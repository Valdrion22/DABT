'use server';

/**
 * Server Actions for Absence Officer role
 * Attendance editing and audit logging
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// Validation schemas
const UpdateAttendanceSchema = z.object({
  recordId: z.string().uuid(),
  newStatus: z.enum(['present', 'absent', 'absent_without_excuse', 'excused', 'late']),
  reason: z.string().min(1).max(500),
  notes: z.string().max(1000).optional(),
});

/**
 * Update attendance status (Absence Officer only)
 */
export async function updateAttendanceStatus(input: unknown) {
  try {
    const supabase = await createClient();
    
    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
      return { error: 'Unauthorized', success: false };
    }
    
    // Get user role and school
    const { data: userRecord } = await (supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .maybeSingle() as any);
    
    if (!userRecord || userRecord.role !== 'attendance_officer') {
      return { error: 'Only attendance officers can edit attendance', success: false };
    }
    
    const schoolId = userRecord.school_id;
    if (!schoolId) {
      return { error: 'School ID not found', success: false };
    }
    
    // Validate input
    const validated = UpdateAttendanceSchema.parse(input);
    
    // Get current attendance record
    const { data: currentRecord, error: fetchError } = await supabase
      .from('attendance_records')
      .select('*, students!inner(id, school_id)')
      .eq('id', validated.recordId)
      .maybeSingle() as any;
    
    if (fetchError || !currentRecord) {
      return { error: 'Attendance record not found', success: false };
    }
    
    // Verify school access
    if (currentRecord.school_id !== schoolId) {
      return { error: 'Cannot edit records from another school', success: false };
    }
    
    const oldStatus = currentRecord.current_status || currentRecord.status;
    
    // Don't update if status is the same
    if (oldStatus === validated.newStatus) {
      return { error: 'Status is already set to this value', success: false };
    }
    
    // Update attendance record
    const { data: updatedRecord, error: updateError } = await ((supabase
      .from('attendance_records') as any)
      .update({
        current_status: validated.newStatus,
        edited_by_user_id: user.id,
        edited_at: new Date().toISOString(),
        edit_reason: validated.reason,
        notes: validated.notes || currentRecord.notes,
        // Set original_status if not already set
        original_status: currentRecord.original_status || oldStatus,
      })
      .eq('id', validated.recordId)
      .select()
      .maybeSingle());
    
    if (updateError) {
      console.error('Error updating attendance:', updateError);
      return { error: 'Failed to update attendance', success: false };
    }
    
    // Create audit log
    const { error: auditError } = await (supabase
      .from('attendance_audit_log')
      .insert({
        attendance_record_id: validated.recordId,
        student_id: currentRecord.student_id,
        school_id: schoolId,
        date: new Date(currentRecord.scanned_at).toISOString().split('T')[0],
        period_id: currentRecord.session_id,
        old_status: oldStatus,
        new_status: validated.newStatus,
        changed_by_user_id: user.id,
        change_reason: validated.reason,
      } as any) as any);
    
    if (auditError) {
      console.error('Error creating audit log:', auditError);
      // Don't fail the whole operation if audit log fails
    }
    
    // Recalculate daily attendance
    const date = new Date(currentRecord.scanned_at).toISOString().split('T')[0];
    await recalculateDailyAttendance(
      currentRecord.student_id,
      schoolId,
      date
    );
    
    // Revalidate relevant pages
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/attendance');
    
    return {
      success: true,
      data: updatedRecord,
    };
  } catch (error) {

    console.error('Update attendance error:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Recalculate daily attendance for a student on a specific date
 */
export async function recalculateDailyAttendance(
  studentId: number,
  schoolId: string,
  date: string
) {
  try {
    const supabase = await createClient();
    
    const startOfDay = `${date}T00:00:00`;
    const endOfDay = `${date}T23:59:59`;
    
    // Get all period attendance for this student on this date
    const { data: logs, error: logsError } = await supabase
      .from('attendance_records')
      .select(`
        *,
        scan_sessions (
          period_number
        )
      `)
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .gte('scanned_at', startOfDay)
      .lte('scanned_at', endOfDay)
      .order('scanned_at', { ascending: true }) as any;
    
    if (logsError || !logs || logs.length === 0) {
      // No records for this date - mark as absent
      await (supabase
        .from('attendance_daily_summary')
        .upsert({
          student_id: studentId,
          school_id: schoolId,
          date,
          computed_status: 'absent',
          first_period_status: null,
          late_count_today: 0,
          total_periods: 0,
          present_periods: 0,
          absent_periods: 0,
          excused_periods: 0,
          updated_at: new Date().toISOString(),
        } as any, {
          onConflict: 'student_id,school_id,date',
        }) as any);
      
      return { success: true, computed_status: 'absent' };
    }
    
    // Calculate stats
    const totalPeriods = logs.length;
    const presentPeriods = logs.filter((l: any) => l.current_status === 'present').length;
    const absentPeriods = logs.filter((l: any) => 
      l.current_status === 'absent' || l.current_status === 'absent_without_excuse'
    ).length;
    const excusedPeriods = logs.filter((l: any) => l.current_status === 'excused').length;
    const latePeriods = logs.filter((l: any) => l.current_status === 'late').length;
    
    // Get first period status
    const firstPeriodLog = logs[0];
    const firstPeriodStatus = firstPeriodLog.current_status;
    
    // Determine computed status
    let computedStatus: string;
    let lateCountToday = latePeriods;
    
    if (absentPeriods === totalPeriods) {
      computedStatus = 'absent';
    } else if (excusedPeriods === totalPeriods) {
      computedStatus = 'excused_absent';
    } else if (
      (firstPeriodStatus === 'absent' || firstPeriodStatus === 'absent_without_excuse') &&
      presentPeriods > 0
    ) {
      // First period absent but present later = late
      computedStatus = 'late';
      lateCountToday = latePeriods + 1;
    } else if (presentPeriods === totalPeriods) {
      computedStatus = 'present';
    } else if (presentPeriods > 0) {
      computedStatus = 'partial_absence';
    } else {
      computedStatus = 'absent';
    }
    
    // Upsert daily summary
    const { error: upsertError } = await (supabase
      .from('attendance_daily_summary')
      .upsert({
        student_id: studentId,
        school_id: schoolId,
        date,
        computed_status: computedStatus,
        first_period_status: firstPeriodStatus,
        late_count_today: lateCountToday,
        total_periods: totalPeriods,
        present_periods: presentPeriods,
        absent_periods: absentPeriods,
        excused_periods: excusedPeriods,
        updated_at: new Date().toISOString(),
      } as any, {
        onConflict: 'student_id,school_id,date',
      }) as any);
    
    if (upsertError) {
      console.error('Error upserting daily summary:', upsertError);
      return { success: false, error: upsertError.message };
    }
    
    return { success: true, computed_status: computedStatus };
  } catch (error) {

    console.error('Recalculate daily attendance error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Calculate late-to-absence equivalent for a student
 */
export async function calculateLateAbsenceEquivalent(
  studentId: number,
  schoolId: string,
  startDate?: string,
  endDate?: string
) {
  try {
    const supabase = await createClient();
    
    // Get school's late policy
    const { data: policy } = await (supabase
      .from('late_policy')
      .select('late_count_threshold')
      .eq('school_id', schoolId)
      .maybeSingle() as any);
    
    const threshold = policy?.late_count_threshold || 5;
    
    // Count late days
    let query = supabase
      .from('attendance_daily_summary')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .eq('computed_status', 'late');
    
    if (startDate) {
      query = query.gte('date', startDate);
    }
    
    if (endDate) {
      query = query.lte('date', endDate);
    }
    
    const { count: lateCount } = await query;
    
    const absenceEquivalent = Math.floor((lateCount || 0) / threshold);
    
    return {
      success: true,
      data: {
        lateCount: lateCount || 0,
        threshold,
        absenceEquivalent,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Bulk update attendance status (for multiple records)
 */
export async function bulkUpdateAttendanceStatus(input: unknown) {
  try {
    const supabase = await createClient();
    
    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user || authError) {
      return { error: 'Unauthorized', success: false };
    }
    
    // Get user role and school
    const { data: userRecord } = await (supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .maybeSingle() as any);
    
    if (!userRecord || userRecord.role !== 'attendance_officer') {
      return { error: 'Only attendance officers can edit attendance', success: false };
    }
    
    const BulkUpdateSchema = z.object({
      updates: z.array(z.object({
        recordId: z.string().uuid(),
        newStatus: z.enum(['present', 'absent', 'absent_without_excuse', 'excused', 'late']),
        reason: z.string().min(1).max(500),
      })),
    });
    
    const validated = BulkUpdateSchema.parse(input);
    
    const results = [];
    
    for (const update of validated.updates) {
      const result = await updateAttendanceStatus({
        recordId: update.recordId,
        newStatus: update.newStatus,
        reason: update.reason,
      });
      
      results.push({
        recordId: update.recordId,
        success: result.success,
        error: result.error,
      });
    }
    
    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;
    
    return {
      success: true,
      data: {
        total: results.length,
        successCount,
        failCount,
        results,
      },
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}
