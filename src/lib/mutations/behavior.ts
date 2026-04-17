/**
 * Behavior Mutations
 * Server actions for behavior incident operations
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

async function getTeacherId() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  
  const { data: teacher } = await (supabase
    .from('teachers') as any)
    .select('id, role')
    .eq('email', session.user.email)
    .single();
  
  return teacher;
}

export async function updateIncidentStatus(
  incidentId: string,
  newStatus: string,
  notes?: string
) {
  try {
    const supabase = await createClient();
    const teacher = await getTeacherId();
    
    if (!teacher) {
      return { error: 'Unauthorized', success: false };
    }
    
    const updates: Record<string, any> = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };
    
    if (newStatus === 'arrived') {
      updates.arrived_at = new Date().toISOString();
    } else if (newStatus === 'in_review') {
      updates.reviewed_at = new Date().toISOString();
    } else if (newStatus === 'decision_applied' || newStatus === 'closed') {
      updates.resolved_at = new Date().toISOString();
      if (notes) updates.decision_notes = notes;
    }
    
    const { error } = await (supabase
      .from('incident_queue') as any)
      .update(updates)
      .eq('id', incidentId);
    
    if (error) {
      return { error: error.message, success: false };
    }
    
    // Log action
    await (supabase.rpc as any)('log_incident_action', {
      p_incident_id: incidentId,
      p_action: 'status_changed',
      p_actor_id: teacher.id,
      p_actor_role: teacher.role,
      p_new_value: JSON.stringify({ status: newStatus, notes }),
    });
    
    revalidatePath('/dashboard/behavior');
    
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function applyDecision(
  incidentId: string,
  decision: string,
  decisionNotes?: string,
  notifyParent: boolean = false
) {
  try {
    const supabase = await createClient();
    const teacher = await getTeacherId();
    
    if (!teacher) {
      return { error: 'Unauthorized', success: false };
    }
    
    const updates = {
      status: 'decision_applied',
      decision,
      decision_notes: decisionNotes,
      parent_notified: notifyParent,
      resolved_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    const { error } = await (supabase
      .from('incident_queue') as any)
      .update(updates)
      .eq('id', incidentId);
    
    if (error) {
      return { error: error.message, success: false };
    }
    
    await (supabase.rpc as any)('log_incident_action', {
      p_incident_id: incidentId,
      p_action: 'decision_applied',
      p_actor_id: teacher.id,
      p_actor_role: teacher.role,
      p_new_value: JSON.stringify({ decision, decisionNotes, notifyParent }),
    });
    
    revalidatePath('/dashboard/behavior');
    
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}
