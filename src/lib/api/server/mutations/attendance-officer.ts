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
      .select('id, role:active_role, school_id')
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
        status: validated.newStatus === 'absent_without_excuse' ? 'absent' : validated.newStatus,
        marked_by: userRecord.id ?? null,
        marked_at: new Date().toISOString(),
        notes: validated.notes || currentRecord.notes,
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
      .from('audit_logs')
      .insert({
        school_id: schoolId,
        actor_profile_id: userRecord.id ?? null,
        action: 'attendance_status_updated',
        entity_table: 'attendance_records',
        entity_id: validated.recordId,
        old_values: { status: oldStatus },
        new_values: {
          student_id: currentRecord.student_id,
          session_id: currentRecord.session_id,
          status: validated.newStatus,
          change_reason: validated.reason,
        },
      } as any) as any);
    
    if (auditError) {
      console.error('Error creating audit log:', auditError);
      // Don't fail the whole operation if audit log fails
    }
    
    // Recalculate daily attendance
    const date = new Date(currentRecord.marked_at || currentRecord.created_at).toISOString().split('T')[0];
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
        attendance_sessions!inner (
          attendance_date,
          periods(period_number)
        )
      `)
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .gte('marked_at', startOfDay)
      .lte('marked_at', endOfDay)
      .order('marked_at', { ascending: true }) as any;
    
    if (logsError || !logs || logs.length === 0) {
      // No records for this date - mark as absent
      await (supabase
        .from('attendance_daily_summary')
        .upsert({
          student_id: studentId,
          school_id: schoolId,
          attendance_date: date,
          status: 'absent',
          present_periods: 0,
          absent_periods: 0,
          late_periods: 0,
          excused_periods: 0,
          updated_at: new Date().toISOString(),
        } as any, {
          onConflict: 'student_id,attendance_date',
        }) as any);
      
      return { success: true, computed_status: 'absent' };
    }
    
    // Calculate stats
    const totalPeriods = logs.length;
    const presentPeriods = logs.filter((l: any) => l.status === 'present').length;
    const absentPeriods = logs.filter((l: any) => 
      l.status === 'absent'
    ).length;
    const excusedPeriods = logs.filter((l: any) => l.status === 'excused').length;
    const latePeriods = logs.filter((l: any) => l.status === 'late').length;
    
    // Get first period status
    const firstPeriodLog = logs[0];
    const firstPeriodStatus = firstPeriodLog.status;
    
    // Determine computed status
    let computedStatus: string;
    let lateCountToday = latePeriods;
    
    if (absentPeriods === totalPeriods) {
      computedStatus = 'absent';
    } else if (excusedPeriods === totalPeriods) {
      computedStatus = 'excused_absent';
    } else if (
      firstPeriodStatus === 'absent' &&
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
          attendance_date: date,
          status: computedStatus === 'partial_absence' ? 'absent' : computedStatus,
          present_periods: presentPeriods,
          absent_periods: absentPeriods,
          late_periods: lateCountToday,
          excused_periods: excusedPeriods,
          updated_at: new Date().toISOString(),
        } as any, {
        onConflict: 'student_id,attendance_date',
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
    const threshold = 5;
    
    // Count late days
    let query = supabase
      .from('attendance_daily_summary')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .eq('status', 'late');
    
    if (startDate) {
      query = query.gte('attendance_date', startDate);
    }
    
    if (endDate) {
      query = query.lte('attendance_date', endDate);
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
      .select('id, role:active_role, school_id')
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
