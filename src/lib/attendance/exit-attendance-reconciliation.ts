/**
 * Exit-Attendance Reconciliation System
 * 
 * Automatically detects when student absences overlap with approved exits
 * Prevents false absence flags when student is out with teacher permission
 */

import { createClient } from '@/lib/supabase/client';

export interface ReconciliationResult {
  studentId: number;
  date: string;
  periodNumber: number;
  attendanceStatus: 'absent' | 'present' | 'late' | 'excused';
  hasActiveExit: boolean;
  exitDetails?: {
    exitId: string;
    destination: string;
    approvedBy: string;
    approvedByName: string;
    exitTime: string | null;
    expectedReturn: string | null;
    actualReturn?: string | null;
    status: string | null;
    requiresScanReturn: boolean | null;
  };
  needsReview: boolean;
  reviewReason?: string;
  suggestedAction?: 'mark_excused' | 'confirm_absence' | 'wait_for_return' | 'no_action';
}

/**
 * Check if student absence overlaps with approved exit
 */
export async function reconcileAttendanceWithExits(
  studentId: number,
  schoolId: string,
  date: string,
  periodNumber?: number
): Promise<ReconciliationResult[]> {
  const supabase = createClient();
  
  const startOfDay = `${date}T00:00:00`;
  const endOfDay = `${date}T23:59:59`;
  
  // Get attendance records for this student on this date
  const { data: attendanceRecords, error: attError } = await supabase
    .from('attendance_records')
    .select(`
      *,
      scan_sessions (
        period_number,
        started_at
      )
    `)
    .eq('student_id', studentId)
    .eq('school_id', schoolId)
    .gte('scanned_at', startOfDay)
    .lte('scanned_at', endOfDay)
    .order('scanned_at', { ascending: true });
  
  if (attError) {
    console.error('Reconciliation attendance fetch error:', attError);
    return [];
  }
  
  // Get exit requests for this student on this date
  const { data: exitRequests, error: exitError } = await supabase
    .from('exit_requests')
    .select(`
      *,
      exit_destinations (
        name_en,
        name_ar
      ),
      teachers:requested_by (
        full_name_en,
        full_name_ar
      )
    `)
    .eq('student_id', studentId)
    .eq('school_id', schoolId)
    .gte('requested_at', startOfDay)
    .lte('requested_at', endOfDay)
    .in('status', ['approved', 'returned', 'overdue']);
  
  if (exitError) {
    console.error('Reconciliation exit fetch error:', exitError);
    return [];
  }
  
  const results: ReconciliationResult[] = [];
  
  // Process each attendance record
  for (const record of attendanceRecords || []) {
    // Guard against null scanned_at
    if (!record.scanned_at) {
      continue;
    }
    
    const status = record.current_status || record.status;
    const period = (record.scan_sessions as any)?.period_number;
    const recordTime = new Date(record.scanned_at);
    
    // Only check absent records
    if (status !== 'absent' && status !== 'absent_without_excuse') {
      continue;
    }
    
    // Find overlapping exit
    const overlappingExit = (exitRequests || []).find((exit: any) => {
      if (!exit.requested_at) return false;
      
      const exitStart = new Date(exit.requested_at);
      const exitEnd = exit.returned_at 
        ? new Date(exit.returned_at)
        : exit.expected_return_at 
        ? new Date(exit.expected_return_at)
        : null;
      
      if (!exitEnd) return false;
      
      // Check if attendance record time falls within exit window
      return recordTime >= exitStart && recordTime <= exitEnd;
    });
    
    if (overlappingExit) {
      const teacher = (overlappingExit as any).teachers;
      const destination = (overlappingExit as any).exit_destinations;
      
      results.push({
        studentId,
        date,
        periodNumber: period || 0,
        attendanceStatus: status as any,
        hasActiveExit: true,
        exitDetails: {
          exitId: overlappingExit.id,
          destination: destination?.name_en || overlappingExit.reason || 'Unknown',
          approvedBy: overlappingExit.requested_by,
          approvedByName: teacher?.full_name_en || 'Unknown Teacher',
          exitTime: overlappingExit.requested_at,
          expectedReturn: overlappingExit.expected_return_at,
          actualReturn: overlappingExit.returned_at,
          status: overlappingExit.status,
          requiresScanReturn: overlappingExit.requires_scan_return,
        },
        needsReview: true,
        reviewReason: overlappingExit.status === 'returned' 
          ? 'Student returned from approved exit - absence may be valid'
          : overlappingExit.status === 'overdue'
          ? 'Student overdue from exit - needs immediate attention'
          : 'Student out with teacher permission during this period',
        suggestedAction: overlappingExit.status === 'returned'
          ? 'mark_excused'
          : overlappingExit.status === 'overdue'
          ? 'confirm_absence'
          : 'wait_for_return',
      });
    } else {
      // No exit found - genuine absence
      results.push({
        studentId,
        date,
        periodNumber: period || 0,
        attendanceStatus: status as any,
        hasActiveExit: false,
        needsReview: false,
        suggestedAction: 'no_action',
      });
    }
  }
  
  return results;
}

/**
 * Get all students with absence-exit overlaps for Attendance Officer review
 */
export async function getAbsenceExitOverlaps(
  schoolId: string,
  date: string
): Promise<ReconciliationResult[]> {
  const supabase = createClient();
  
  const startOfDay = `${date}T00:00:00`;
  const endOfDay = `${date}T23:59:59`;
  
  // Get all absent students for this date
  const { data: absentRecords } = await supabase
    .from('attendance_records')
    .select('student_id')
    .eq('school_id', schoolId)
    .gte('scanned_at', startOfDay)
    .lte('scanned_at', endOfDay)
    .in('current_status', ['absent', 'absent_without_excuse']);
  
  if (!absentRecords || absentRecords.length === 0) {
    return [];
  }
  
  // Get unique student IDs
  const studentIds = [...new Set(absentRecords.map(r => r.student_id))];
  
  // Reconcile each student
  const allResults: ReconciliationResult[] = [];
  
  for (const studentId of studentIds) {
    const results = await reconcileAttendanceWithExits(studentId, schoolId, date);
    allResults.push(...results.filter(r => r.needsReview));
  }
  
  return allResults;
}

/**
 * Auto-mark absences as excused when exit is returned
 * Called by cron or when exit status changes to 'returned'
 */
export async function autoMarkExitAbsencesAsExcused(
  exitId: string,
  schoolId: string
): Promise<{ success: boolean; updatedCount: number }> {
  const supabase = createClient();
  
  // Get exit details
  const { data: exit } = await supabase
    .from('exit_requests')
    .select('student_id, requested_at, returned_at, expected_return_at')
    .eq('id', exitId)
    .eq('school_id', schoolId)
    .single();
  
  if (!exit || !exit.requested_at) {
    return { success: false, updatedCount: 0 };
  }
  
  const exitStart = new Date(exit.requested_at);
  const exitEnd = exit.returned_at 
    ? new Date(exit.returned_at)
    : exit.expected_return_at
    ? new Date(exit.expected_return_at)
    : null;
  
  if (!exitEnd) {
    return { success: false, updatedCount: 0 };
  }
  
  // Find attendance records during exit window
  const { data: records } = await supabase
    .from('attendance_records')
    .select('id')
    .eq('student_id', exit.student_id)
    .eq('school_id', schoolId)
    .gte('scanned_at', exitStart.toISOString())
    .lte('scanned_at', exitEnd.toISOString())
    .in('current_status', ['absent', 'absent_without_excuse']);
  
  if (!records || records.length === 0) {
    return { success: true, updatedCount: 0 };
  }
  
  // Update records to excused
  const { error } = await supabase
    .from('attendance_records')
    .update({
      current_status: 'excused',
      edit_reason: `Auto-excused: Student was on approved exit (Exit ID: ${exitId})`,
      edited_at: new Date().toISOString(),
    })
    .in('id', records.map(r => r.id));
  
  if (error) {
    console.error('Auto-mark excused error:', error);
    return { success: false, updatedCount: 0 };
  }
  
  return { success: true, updatedCount: records.length };
}
