/**
 * Attendance Scanner Logic
 * Handles QR-based attendance recording
 */

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from './qr-resolver';

export interface AttendanceContext {
  teacherId: string;
  schoolId: string;
  classId?: string;
  sectionId?: string;
  grade?: string;
  section?: string;
  subjectId?: string;
  subject?: string;
  scheduleId?: string;
  periodId?: string;
  sessionId?: string;
  date: string; // YYYY-MM-DD
}

export interface AttendanceResult {
  ok: boolean;
  result:
    | 'attendance_recorded'
    | 'already_recorded'
    | 'wrong_class'
    | 'invalid_qr'
    | 'student_not_found'
    | 'session_not_found'
    | 'unauthorized'
    | 'error';
  message: string;
  student?: {
    id: number;
    name: string;
    nameAr: string;
    className: string;
  };
  attendanceId?: string;
}

/**
 * Record attendance from QR scan
 */
export async function recordAttendanceFromQr(
  rawPayload: string,
  context: AttendanceContext
): Promise<AttendanceResult> {
  try {
    const supabase = await createClient();
    
    // Resolve student
    const resolution = await resolveStudentFromCardQr(rawPayload, context.schoolId);
    
    if (!resolution.ok || !resolution.student) {
      return {
        ok: false,
        result: resolution.result as any,
        message: resolution.message,
      };
    }
    
    const student = resolution.student;
    
    // Verify student is in correct class/section if specified
    if (context.grade && context.section) {
      if (student.grade !== context.grade || student.section !== context.section) {
        return {
          ok: false,
          result: 'wrong_class',
          message: `Student is in ${student.className}, not ${context.grade}/${context.section}`,
          student: {
            id: student.id,
            name: student.name,
            nameAr: student.nameAr,
            className: student.className,
          },
        };
      }
    }
    
    // Get or create session
    let sessionId = context.sessionId;
    
    if (!sessionId) {
      // Create new session
      const { data: session, error: sessionError } = await supabase
        .from('scan_sessions')
        .insert({
          school_id: context.schoolId,
          teacher_id: context.teacherId,
          session_date: context.date,
          grade: context.grade,
          section: context.section,
          subject: context.subject,
          period_number: context.periodId ? parseInt(context.periodId) : null,
          status: 'active',
          mode: 'attendance',
        })
        .select('id')
        .single();
      
      if (sessionError || !session) {
        return {
          ok: false,
          result: 'session_not_found',
          message: 'Failed to create attendance session',
        };
      }
      
      sessionId = session.id;
    }
    
    // Check if already recorded
    const { data: existing } = await supabase
      .from('attendance_logs')
      .select('id')
      .eq('session_id', sessionId)
      .eq('student_id', student.id)
      .single();
    
    if (existing) {
      return {
        ok: false,
        result: 'already_recorded',
        message: 'Attendance already recorded for this student',
        student: {
          id: student.id,
          name: student.name,
          nameAr: student.nameAr,
          className: student.className,
        },
      };
    }
    
    // Record attendance
    const { data: attendance, error: attendanceError } = await supabase
      .from('attendance_logs')
      .insert({
        school_id: context.schoolId,
        session_id: sessionId,
        student_id: student.id,
        status: 'present',
        scanned_by: context.teacherId,
        scan_method: 'qr_code',
        scanned_at: new Date().toISOString(),
      })
      .select('id')
      .single();
    
    if (attendanceError || !attendance) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to record attendance',
      };
    }
    
    // Update session counts
    if (sessionId) {
      await supabase.rpc('update_session_statistics', {
        p_session_id: sessionId,
      });
      
      // Log scan event
      await supabase.from('attendance_scan_logs').insert({
        school_id: context.schoolId,
        session_id: sessionId,
        teacher_id: context.teacherId,
        raw_payload: rawPayload,
        result: 'success',
        message: 'Attendance recorded successfully',
        card_id: null,
      });
    }
    
    return {
      ok: true,
      result: 'attendance_recorded',
      message: 'Attendance recorded successfully',
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
      },
      attendanceId: attendance.id,
    };
  } catch (error) {
    console.error('Attendance recording error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
