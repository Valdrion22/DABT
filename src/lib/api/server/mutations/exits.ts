/**
 * Server Actions for Exit Management
 * Replaces NestJS exit service methods
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

interface HealthCardRules {
  allow_assembly_entry?: boolean | null;
  allow_recess_entry?: boolean | null;
  max_exits_per_day?: number | null;
  min_exit_duration_minutes?: number | null;
  requires_scan_return?: boolean | null;
}

interface CurrentPeriodInfo {
  period_type: string | null;
  period_name?: string | null;
}

async function getActiveHealthCard(supabase: any, studentId: number) {
  const { data } = await supabase
    .from('health_cards')
    .select(`
      allow_assembly_entry,
      allow_recess_entry,
      max_exits_per_day,
      min_exit_duration_minutes,
      requires_scan_return
    `)
    .eq('student_id', studentId)
    .eq('is_active', true)
    .maybeSingle();

  return (data ?? null) as HealthCardRules | null;
}

async function getCurrentPeriodInfo(supabase: any, schoolId: string) {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 8);
  const dayOfWeek = now.getDay();

  const { data } = await supabase
    .from('schedule_templates')
    .select('period_type, period_name')
    .eq('school_id', schoolId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)
    .lte('start_time', currentTime)
    .gte('end_time', currentTime)
    .maybeSingle();

  return (data ?? null) as CurrentPeriodInfo | null;
}

async function getStudentExitCountForToday(supabase: any, schoolId: string, studentId: number) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const { count } = await supabase
    .from('exit_requests')
    .select('*', { count: 'exact', head: true })
    .eq('school_id', schoolId)
    .eq('student_id', studentId)
    .gte('requested_at', startOfDay.toISOString())
    .lt('requested_at', endOfDay.toISOString())
    .neq('status', 'cancelled');

  return count ?? 0;
}

export async function approveExit(exitId: number) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info from users table
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('person_id, school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Verify exit belongs to teacher's school
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .select('school_id, status')
      .eq('id', exitId)
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Exit request not found' };
    }

    if (exitRequest.school_id !== teacher.school_id) {
      return { success: false, error: 'Cannot approve exits from other schools' };
    }

    if (exitRequest.status !== 'pending') {
      return { success: false, error: 'Exit request already processed' };
    }

    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString(),
      })
      .eq('id', exitId)
      .eq('school_id', teacher.school_id);

    if (updateError) {
      console.error('Failed to approve exit:', updateError);
      return { success: false, error: 'Failed to approve exit' };
    }

    // Revalidate the exits page
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}

export async function rejectExit(exitId: number) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info from users table
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('person_id, school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Verify exit belongs to teacher's school
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .select('school_id, status')
      .eq('id', exitId)
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Exit request not found' };
    }

    if (exitRequest.school_id !== teacher.school_id) {
      return { success: false, error: 'Cannot reject exits from other schools' };
    }

    if (exitRequest.status !== 'pending') {
      return { success: false, error: 'Exit request already processed' };
    }

    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'cancelled',
        approved_at: new Date().toISOString(),
      })
      .eq('id', exitId)
      .eq('school_id', teacher.school_id);

    if (updateError) {
      console.error('Failed to reject exit:', updateError);
      return { success: false, error: 'Failed to reject exit' };
    }

    // Revalidate the exits page
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}

export async function createExitRequest(
  studentId: number, 
  reason: string,
  destinationId: string | null = null,
  durationMinutes: number = 15
) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info from users table
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('school_id, person_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Verify student belongs to teacher's school
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, school_id, has_special_permissions')
      .eq('id', studentId)
      .single();

    if (studentError || !student) {
      return { success: false, error: 'Student not found' };
    }

    if (student.school_id !== teacher.school_id) {
      return { success: false, error: 'Cannot create exit for students from other schools' };
    }

    // Check health card for special rules
    let requiresScanReturn = true;
    let minDuration = durationMinutes;
    
    if (student.has_special_permissions) {
      const [healthCard, currentPeriod] = await Promise.all([
        getActiveHealthCard(supabase, studentId),
        getCurrentPeriodInfo(supabase, teacher.school_id),
      ]);
      
      if (healthCard) {
        requiresScanReturn = healthCard.requires_scan_return ?? true;
        if (healthCard.min_exit_duration_minutes && healthCard.min_exit_duration_minutes > durationMinutes) {
          minDuration = healthCard.min_exit_duration_minutes;
        }

        const periodType = currentPeriod?.period_type;
        const isAssemblyPeriod = periodType === 'assembly';
        const isRecessPeriod = periodType === 'break' || periodType === 'lunch';

        if (isAssemblyPeriod && healthCard.allow_assembly_entry === false) {
          return {
            success: false,
            error: 'This student cannot be issued an exit during assembly according to the active health card.',
          };
        }

        if (isRecessPeriod && healthCard.allow_recess_entry === false) {
          return {
            success: false,
            error: 'This student cannot be issued an exit during recess according to the active health card.',
          };
        }

        if (healthCard.max_exits_per_day && healthCard.max_exits_per_day > 0) {
          const todaysExitCount = await getStudentExitCountForToday(
            supabase,
            teacher.school_id,
            studentId
          );

          if (todaysExitCount >= healthCard.max_exits_per_day) {
            return {
              success: false,
              error: `This student has reached the daily exit limit (${healthCard.max_exits_per_day}).`,
            };
          }
        }
      }
    }

    // Create exit request matching actual DB schema
    // Teacher auto-approves when creating exit request
    const now = new Date().toISOString();
    const { data, error: insertError} = await supabase
      .from('exit_requests')
      .insert({
        student_id: studentId,
        school_id: teacher.school_id,
        requested_by: session.user.id,
        destination_id: destinationId || 'other',
        reason: reason,
        requested_at: now,
        expected_duration_minutes: minDuration,
        expected_return_at: new Date(Date.now() + minDuration * 60 * 1000).toISOString(),
        status: 'approved',
        approved_by: session.user.id,
        approved_at: now,
        requires_scan_return: requiresScanReturn,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Failed to create exit request:', insertError);
      return { success: false, error: 'Failed to create exit request' };
    }

    // Revalidate the exits page
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true, data };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}

export async function markExitReturned(
  exitId: string,
  verificationMethod: 'qr_scan' | 'manual_button' = 'manual_button'
) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Get exit request
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .select('*, students!inner(has_special_permissions)')
      .eq('id', exitId)
      .eq('school_id', teacher.school_id)
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Exit request not found' };
    }

    if (exitRequest.status !== 'approved' && exitRequest.status !== 'overdue') {
      return { success: false, error: 'Exit not active' };
    }

    // Check if scan is required
    const requiresScan = exitRequest.requires_scan_return ?? true;
    
    if (requiresScan && verificationMethod === 'manual_button') {
      // Random check: 30% chance teacher must scan instead
      const randomCheck = Math.random() < 0.3;
      if (randomCheck) {
        return { 
          success: false, 
          error: 'SCAN_REQUIRED',
          message: 'Random verification check - please scan student QR code'
        };
      }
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
        actual_duration_minutes: actualDurationMinutes,
        return_verified_by: session.user.id,
        return_verification_method: verificationMethod,
      })
      .eq('id', exitId)
      .eq('school_id', teacher.school_id);

    if (updateError) {
      console.error('Failed to mark exit returned:', updateError);
      return { success: false, error: 'Failed to mark return' };
    }

    // Revalidate
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true, actualDurationMinutes };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}

export async function markExitReturnedByQR(studentQRData: string, expectedExitId?: string) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Parse QR data to get student ID
    const studentId = parseInt(studentQRData.split(':').pop() || '0');
    if (!studentId) {
      return { success: false, error: 'Invalid QR code' };
    }

    // Get teacher info
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', session.user.id)
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    let exitQuery = supabase
      .from('exit_requests')
      .select('*')
      .eq('school_id', teacher.school_id)
      .in('status', ['approved', 'overdue']);

    if (expectedExitId) {
      exitQuery = exitQuery.eq('id', expectedExitId);
    } else {
      exitQuery = exitQuery.eq('student_id', studentId);
    }

    const { data: exitRequest, error: exitError } = await exitQuery
      .order('requested_at', { ascending: false })
      .limit(1)
      .single();

    if (exitError || !exitRequest) {
      return {
        success: false,
        error: expectedExitId
          ? 'The requested exit was not found or is no longer active.'
          : 'No active exit found for this student',
      };
    }

    if (String(exitRequest.student_id) !== String(studentId)) {
      return {
        success: false,
        error: 'Scanned QR does not match the intended student for this exit.',
      };
    }

    // Mark as returned via QR scan
    return await markExitReturned(exitRequest.id, 'qr_scan');
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}
