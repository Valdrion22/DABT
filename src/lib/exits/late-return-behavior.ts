/**
 * Late Return Behavior Integration
 * Creates behavior incidents from late returns
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface LateReturnBehaviorInput {
  exitRequestId: string;
  studentId: number;
  schoolId: string;
  teacherId: string;
  overdueMinutes: number;
  destinationId: string;
}

/**
 * Create behavior incident from late return
 * Severity escalates based on overdue time
 */
export async function createBehaviorFromLateReturn(
  input: LateReturnBehaviorInput
): Promise<{ success: boolean; incidentId?: string; error?: string }> {
  const { exitRequestId, studentId, schoolId, teacherId, overdueMinutes, destinationId } = input;
  
  const supabase = await createClient();
  
  try {
    // Determine severity based on overdue time
    let severityLevel: 'level_1' | 'level_2' | 'level_3' = 'level_1';
    let violationType = 'late_return_minor';
    
    if (overdueMinutes > 30) {
      severityLevel = 'level_3';
      violationType = 'late_return_critical';
    } else if (overdueMinutes > 15) {
      severityLevel = 'level_2';
      violationType = 'late_return_major';
    }
    
    // Check if behavior incident already exists for this exit
    const { data: existing } = await supabase
      .from('behavior_incidents')
      .select('id')
      .eq('school_id', schoolId)
      .eq('student_id', studentId)
      .eq('incident_type', violationType)
      .maybeSingle();
    
    if (existing) {
      return { success: true, incidentId: existing.id };
    }
    
    // Create behavior incident
    const { data, error } = await supabase
      .from('behavior_incidents')
      .insert({
        school_id: schoolId,
        student_id: studentId,
        created_by: teacherId,
        type: 'negative',
        incident_type: violationType,
        category: 'general',
        severity_level: severityLevel,
        description: `Student returned ${overdueMinutes} minutes late from ${destinationId}`,
        incident_time: new Date().toISOString(),
        status: 'open',
        resolution_status: 'pending',
      })
      .select('id')
      .single();
    
    if (error) {
      console.error('Failed to create behavior incident:', error);
      return { success: false, error: 'Failed to create behavior incident' };
    }
    
    return { success: true, incidentId: data.id };
  } catch (error) {

    console.error('Unexpected error creating behavior from late return:', error);
    return { success: false, error: 'Internal server error' };
  }
}

/**
 * Check for repeated late returns and escalate if needed
 */
export async function checkRepeatedLateReturns(
  studentId: number,
  schoolId: string
): Promise<{
  shouldEscalate: boolean;
  lateReturnCount: number;
  recommendation?: string;
}> {
  const supabase = await createClient();
  
  try {
    // Count late returns in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { data, error } = await supabase
      .from('exit_requests')
      .select('id, actual_duration_minutes, expected_duration_minutes')
      .eq('school_id', schoolId)
      .eq('student_id', studentId)
      .eq('status', 'returned')
      .gte('requested_at', thirtyDaysAgo.toISOString());
    
    if (error) {
      console.error('Error checking late returns:', error);
      return { shouldEscalate: false, lateReturnCount: 0 };
    }
    
    // Count how many were late
    const lateReturns = (data || []).filter((exit: any) => {
      const actual = exit.actual_duration_minutes || 0;
      const expected = exit.expected_duration_minutes || 0;
      return actual > expected + 5; // 5 min grace period
    });
    
    const lateReturnCount = lateReturns.length;
    
    // Escalation thresholds
    if (lateReturnCount >= 5) {
      return {
        shouldEscalate: true,
        lateReturnCount,
        recommendation: 'Consider administrative referral - 5+ late returns in 30 days'
      };
    }
    
    if (lateReturnCount >= 3) {
      return {
        shouldEscalate: true,
        lateReturnCount,
        recommendation: 'Parent notification recommended - 3+ late returns in 30 days'
      };
    }
    
    return { shouldEscalate: false, lateReturnCount };
  } catch (error) {

    console.error('Error checking repeated late returns:', error);
    return { shouldEscalate: false, lateReturnCount: 0 };
  }
}
