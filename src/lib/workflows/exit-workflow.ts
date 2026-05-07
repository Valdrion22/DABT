/**
 * Exit Request Workflow System
 * 
 * Handles the complete workflow for exit requests:
 * 1. Teacher creates exit request
 * 2. Automatic approval based on rules
 * 3. Notifications sent to relevant staff
 * 4. Tracking and monitoring
 * 5. Return verification
 */

import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];
type ExitInsert = Database['public']['Tables']['exit_requests']['Insert'];

export interface ExitSubmission {
  student_id: string;
  destination_id?: string | null;
  destination: string;
  reason: string;
  expected_return_at?: string;
  expected_duration_minutes?: number;
}

export interface ExitWorkflowResult {
  success: boolean;
  exit_id?: string;
  notifications_sent?: string[];
  auto_approved?: boolean;
  error?: string;
}

/**
 * Submit an exit request with automatic workflow
 */
export async function submitExitRequest(
  submission: ExitSubmission
): Promise<ExitWorkflowResult> {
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
      .select('id, school_id, full_name_ar, full_name_en, active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (profileError || !profile) {
      return { success: false, error: 'User profile not found' };
    }

    // Check for active exits
    const { count: activeExits } = await supabase
      .from('exit_requests')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', submission.student_id)
      .eq('school_id', profile.school_id)
      .in('status', ['open', 'approved', 'outside', 'overdue']);

    if (activeExits && activeExits > 0) {
      return { success: false, error: 'Student already has an active exit' };
    }

    // Calculate expected return time
    const durationMinutes = submission.expected_duration_minutes || 15;
    const expectedReturnAt = submission.expected_return_at || 
      new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();

    // Create exit request with auto-approval
    const exitData: ExitInsert = {
      school_id: profile.school_id,
      student_id: submission.student_id,
      destination_id: submission.destination_id || null,
      destination: submission.destination,
      reason: submission.reason,
      requested_by: profile.id,
      requested_at: new Date().toISOString(),
      expected_return_at: expectedReturnAt,
      status: 'approved', // Auto-approve for teachers
      approved_by: profile.id,
      approved_at: new Date().toISOString(),
    };

    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .insert(exitData)
      .select()
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Failed to create exit request' };
    }

    // Send notifications
    const notificationsSent = await sendExitNotifications(
      exitRequest as ExitRequest,
      profile.school_id,
      {
        teacher_name: profile.full_name_ar || profile.full_name_en || 'Teacher',
        auto_approved: true,
      }
    );

    // Create audit log
    await createAuditLog(supabase, {
      school_id: profile.school_id,
      actor_profile_id: profile.id,
      action: 'exit_request_created',
      entity_table: 'exit_requests',
      entity_id: exitRequest.id,
      new_values: exitData,
    });

    return {
      success: true,
      exit_id: exitRequest.id,
      notifications_sent: notificationsSent,
      auto_approved: true,
    };
  } catch (error) {
    console.error('Error submitting exit request:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Send notifications to relevant staff for exit requests
 */
async function sendExitNotifications(
  exitRequest: ExitRequest,
  school_id: string,
  context: { teacher_name: string; auto_approved: boolean }
): Promise<string[]> {
  const supabase = createClient();
  const notificationsSent: string[] = [];

  try {
    // Get student info
    const { data: student } = await supabase
      .from('students')
      .select('full_name_ar, full_name_en, grade_id, class_id, section_id')
      .eq('id', exitRequest.student_id)
      .single();

    if (!student) return notificationsSent;

    const studentName = student.full_name_ar || student.full_name_en || 'Student';

    // Notify attendance officers and student affairs
    const recipientRoles = ['attendance_officer', 'student_affairs', 'principal', 'vice_principal'];

    // Get recipients
    const { data: recipients } = await supabase
      .from('profile_roles')
      .select('profile_id, profiles!inner(id, full_name_ar, full_name_en, auth_user_id)')
      .eq('school_id', school_id)
      .in('role', recipientRoles);

    if (!recipients || recipients.length === 0) return notificationsSent;

    // Create notification message
    const notificationTitle = context.auto_approved
      ? `طلب خروج جديد (تمت الموافقة تلقائياً)`
      : `طلب خروج جديد`;

    const notificationMessage = `
المعلم: ${context.teacher_name}
الطالب: ${studentName}
الوجهة: ${exitRequest.destination}
السبب: ${exitRequest.reason || 'غير محدد'}
الوقت المتوقع للعودة: ${new Date(exitRequest.expected_return_at || '').toLocaleTimeString('ar-SA')}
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
          type: 'exit_request',
          priority: 'medium',
          related_entity_type: 'exit_request',
          related_entity_id: exitRequest.id,
          action_url: `/dashboard/exits/${exitRequest.id}`,
        });

      if (!notifError) {
        notificationsSent.push(profile.id);
      }
    }

    return notificationsSent;
  } catch (error) {
    console.error('Error sending exit notifications:', error);
    return notificationsSent;
  }
}

/**
 * Mark exit as returned with workflow
 */
export async function markExitReturnedWorkflow(
  exit_id: string,
  verification_method: 'qr_scan' | 'manual_button' = 'manual_button'
): Promise<ExitWorkflowResult> {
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

    // Get exit request
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .select('*')
      .eq('id', exit_id)
      .eq('school_id', profile.school_id)
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Exit request not found' };
    }

    if (exitRequest.status !== 'approved' && exitRequest.status !== 'overdue') {
      return { success: false, error: 'Exit not active' };
    }

    // Calculate actual duration
    const requestedAt = new Date(exitRequest.requested_at);
    const returnedAt = new Date();
    const actualDurationMinutes = Math.round((returnedAt.getTime() - requestedAt.getTime()) / 60000);

    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'returned',
        returned_at: returnedAt.toISOString(),
        returned_by: profile.id,
      })
      .eq('id', exit_id);

    if (updateError) {
      return { success: false, error: 'Failed to mark return' };
    }

    // Create audit log
    await createAuditLog(supabase, {
      school_id: profile.school_id,
      actor_profile_id: profile.id,
      action: 'exit_marked_returned',
      entity_table: 'exit_requests',
      entity_id: exit_id,
      new_values: {
        status: 'returned',
        returned_at: returnedAt.toISOString(),
        actual_duration_minutes: actualDurationMinutes,
        verification_method,
      },
    });

    return {
      success: true,
      exit_id,
    };
  } catch (error) {
    console.error('Error marking exit returned:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get active exits for monitoring
 */
export async function getActiveExits(options?: {
  status?: 'approved' | 'overdue';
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
    .from('exit_requests')
    .select(`
      *,
      requested_by_profile:profiles!exit_requests_requested_by_fkey(
        id,
        full_name_ar,
        full_name_en
      ),
      student:students!exit_requests_student_id_fkey(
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
    .in('status', ['approved', 'overdue'])
    .order('requested_at', { ascending: false });

  if (options?.status) {
    query = query.eq('status', options.status);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching active exits:', error);
    return { success: false, data: [], error: error.message };
  }

  return { success: true, data: data || [], error: null };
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
