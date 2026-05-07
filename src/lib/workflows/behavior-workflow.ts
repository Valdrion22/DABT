/**
 * Behavior Workflow System
 * 
 * Handles the complete workflow for behavior incidents:
 * 1. Teacher submits behavior incident
 * 2. Notifications sent to relevant staff (principal, student affairs)
 * 3. Escalation based on severity
 * 4. Tracking and follow-up
 */

import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';

type BehaviorRecord = Database['public']['Tables']['behavior_records']['Row'];
type BehaviorInsert = Database['public']['Tables']['behavior_records']['Insert'];

export interface BehaviorSubmission {
  student_id: string;
  behavior_type: 'positive' | 'negative';
  category: string;
  severity: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  description?: string;
  occurred_at?: string;
}

export interface BehaviorWorkflowResult {
  success: boolean;
  behavior_id?: string;
  notifications_sent?: string[];
  error?: string;
}

/**
 * Submit a behavior incident with automatic workflow
 */
export async function submitBehaviorIncident(
  submission: BehaviorSubmission
): Promise<BehaviorWorkflowResult> {
  try {
    const supabase = createClient();
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'User not authenticated' };
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, school_id, full_name_ar, full_name_en')
      .eq('auth_user_id', user.id)
      .single();

    if (profileError || !profile) {
      return { success: false, error: 'User profile not found' };
    }

    // Create behavior record
    const behaviorData: BehaviorInsert = {
      school_id: profile.school_id,
      student_id: submission.student_id,
      recorded_by: profile.id,
      behavior_type: submission.behavior_type,
      category: submission.category,
      severity: submission.severity,
      title: submission.title,
      description: submission.description || '',
      occurred_at: submission.occurred_at || new Date().toISOString(),
    };

    const { data: behavior, error: behaviorError } = await supabase
      .from('behavior_records')
      .insert(behaviorData)
      .select()
      .single();

    if (behaviorError || !behavior) {
      return { success: false, error: 'Failed to create behavior record' };
    }

    // Send notifications based on severity and type
    const notificationsSent = await sendBehaviorNotifications(
      behavior as BehaviorRecord,
      profile.school_id,
      {
        teacher_name: profile.full_name_ar || profile.full_name_en || 'Teacher',
      }
    );

    // Create audit log
    await createAuditLog(supabase, {
      school_id: profile.school_id,
      actor_profile_id: profile.id,
      action: 'behavior_incident_created',
      entity_table: 'behavior_records',
      entity_id: behavior.id,
      new_values: behaviorData,
    });

    return {
      success: true,
      behavior_id: behavior.id,
      notifications_sent: notificationsSent,
    };
  } catch (error) {
    console.error('Error submitting behavior incident:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send notifications to relevant staff based on behavior severity
 */
async function sendBehaviorNotifications(
  behavior: BehaviorRecord,
  school_id: string,
  context: { teacher_name: string }
): Promise<string[]> {
  const supabase = createClient();
  const notificationsSent: string[] = [];

  try {
    // Get student info
    const { data: student } = await supabase
      .from('students')
      .select('full_name_ar, full_name_en, grade_id, class_id, section_id')
      .eq('id', behavior.student_id)
      .single();

    if (!student) return notificationsSent;

    const studentName = student.full_name_ar || student.full_name_en || 'Student';

    // Determine who should be notified based on severity
    const recipientRoles: string[] = [];

    if (behavior.behavior_type === 'negative') {
      // Negative behavior notifications
      if (behavior.severity === 'urgent' || behavior.severity === 'high') {
        // High severity: Notify principal, vice principal, and student affairs
        recipientRoles.push('principal', 'vice_principal', 'student_affairs');
      } else if (behavior.severity === 'medium') {
        // Medium severity: Notify student affairs
        recipientRoles.push('student_affairs');
      }
      // Low severity: No automatic notification (logged only)
    } else {
      // Positive behavior notifications
      if (behavior.severity === 'high' || behavior.severity === 'urgent') {
        // Exceptional positive behavior: Notify principal
        recipientRoles.push('principal');
      }
    }

    // Get recipients
    const { data: recipients } = await supabase
      .from('profile_roles')
      .select('profile_id, profiles!inner(id, full_name_ar, full_name_en, auth_user_id)')
      .eq('school_id', school_id)
      .in('role', recipientRoles);

    if (!recipients || recipients.length === 0) return notificationsSent;

    // Create notification message
    const notificationTitle = behavior.behavior_type === 'positive'
      ? `سلوك إيجابي: ${behavior.title}`
      : `سلوك سلبي: ${behavior.title}`;

    const notificationMessage = `
المعلم: ${context.teacher_name}
الطالب: ${studentName}
الفئة: ${behavior.category}
الشدة: ${getSeverityLabel(behavior.severity)}
${behavior.description ? `التفاصيل: ${behavior.description}` : ''}
    `.trim();

    // Send notifications to each recipient
    for (const recipient of recipients) {
      const profile = (recipient as any).profiles;
      
      const { error: notifError } = await supabase
        .from('notifications')
        .insert({
          school_id,
          recipient_id: profile.id,
          title: notificationTitle,
          message: notificationMessage,
          type: behavior.behavior_type === 'positive' ? 'behavior_positive' : 'behavior_negative',
          priority: behavior.severity === 'urgent' ? 'high' : behavior.severity === 'high' ? 'medium' : 'low',
          related_entity_type: 'behavior_record',
          related_entity_id: behavior.id,
          action_url: `/dashboard/behavior/${behavior.id}`,
        });

      if (!notifError) {
        notificationsSent.push(profile.id);
      }
    }

    return notificationsSent;
  } catch (error) {
    console.error('Error sending behavior notifications:', error);
    return notificationsSent;
  }
}

/**
 * Get severity label in Arabic
 */
function getSeverityLabel(severity: string): string {
  const labels: Record<string, string> = {
    low: 'منخفض',
    medium: 'متوسط',
    high: 'عالي',
    urgent: 'عاجل',
  };
  return labels[severity] || severity;
}

/**
 * Create audit log entry
 */
async function createAuditLog(
  supabase: any,
  data: {
    school_id: string;
    actor_profile_id: string;
    action: string;
    entity_table: string;
    entity_id: string;
    old_values?: any;
    new_values?: any;
  }
) {
  try {
    await supabase.from('audit_logs').insert(data);
  } catch (error) {
    console.error('Error creating audit log:', error);
  }
}

/**
 * Get behavior incidents for a student (for student affairs/principal review)
 */
export async function getStudentBehaviorHistory(
  student_id: string,
  options?: {
    limit?: number;
    behavior_type?: 'positive' | 'negative';
    severity?: 'low' | 'medium' | 'high' | 'urgent';
  }
) {
  const supabase = createClient();

  let query = supabase
    .from('behavior_records')
    .select(`
      *,
      recorded_by_profile:profiles!behavior_records_recorded_by_fkey(
        id,
        full_name_ar,
        full_name_en
      ),
      student:students!behavior_records_student_id_fkey(
        id,
        full_name_ar,
        full_name_en,
        student_number
      )
    `)
    .eq('student_id', student_id)
    .order('occurred_at', { ascending: false });

  if (options?.behavior_type) {
    query = query.eq('behavior_type', options.behavior_type);
  }

  if (options?.severity) {
    query = query.eq('severity', options.severity);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching behavior history:', error);
    return { success: false, data: [], error: error.message };
  }

  return { success: true, data: data || [], error: null };
}

/**
 * Get pending behavior incidents requiring attention (for student affairs/principal)
 */
export async function getPendingBehaviorIncidents(options?: {
  severity?: 'high' | 'urgent';
  limit?: number;
}) {
  const supabase = createClient();

  // Get current user's school
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, data: [], error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile) return { success: false, data: [], error: 'Profile not found' };

  let query = supabase
    .from('behavior_records')
    .select(`
      *,
      recorded_by_profile:profiles!behavior_records_recorded_by_fkey(
        id,
        full_name_ar,
        full_name_en
      ),
      student:students!behavior_records_student_id_fkey(
        id,
        full_name_ar,
        full_name_en,
        student_number,
        grade_id,
        class_id,
        section_id
      )
    `)
    .eq('school_id', profile.school_id)
    .eq('behavior_type', 'negative')
    .order('occurred_at', { ascending: false });

  if (options?.severity) {
    query = query.eq('severity', options.severity);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching pending behavior incidents:', error);
    return { success: false, data: [], error: error.message };
  }

  return { success: true, data: data || [], error: null };
}
