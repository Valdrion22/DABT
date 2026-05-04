/**
 * ATTENDANCE SCANNER ACTION
 * Records attendance from QR scan with full validation
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQR } from '../qr-resolution';
import type { ScanResponse } from '../types';

export interface AttendanceScanParams {
  rawPayload: string;
  teacherId: string;
  schoolId: string;
  sessionId?: string;
  grade?: string;
  section?: string;
  subject?: string;
  periodId?: number;
  date?: string;
}

export async function recordAttendanceFromQR(
  params: AttendanceScanParams
): Promise<ScanResponse> {
  try {
    const supabase = await createClient();
    const {
      rawPayload,
      teacherId,
      schoolId,
      sessionId,
      grade,
      section,
      subject,
      periodId,
      date = new Date().toISOString().split('T')[0]
    } = params;

    // Step 1: Resolve student from QR
    const resolution = await resolveStudentFromCardQR(rawPayload, schoolId);

    if (!resolution.ok) {
      return {
        ok: false,
        result: resolution.result as any,
        message: resolution.message,
        messageAr: getArabicMessage(resolution.result as any)
      };
    }

    const student = resolution.student;

    // Step 2: Resolve or create attendance session
    let currentSessionId = sessionId;

    if (!currentSessionId) {
      // Create new session
      const { data: newSession, error: sessionError } = await supabase
        .from('scan_sessions')
        .insert({
          school_id: schoolId,
          teacher_id: teacherId,
          grade: grade || student.grade,
          section: section || student.section,
          subject: subject,
          period_number: periodId,
          session_date: date,
          status: 'active',
          mode: 'attendance'
        })
        .select()
        .single();

      if (sessionError || !newSession) {
        return {
          ok: false,
          result: 'error',
          message: 'Failed to create attendance session',
          messageAr: 'فشل إنشاء جلسة الحضور'
        };
      }

      currentSessionId = newSession.id;
    }

    // Step 3: Verify student belongs to this class
    if (grade && section) {
      if (student.grade !== grade || student.section !== section) {
        return {
          ok: false,
          result: 'wrong_class',
          message: `Student belongs to ${student.className}, not ${section} - ${grade}`,
          messageAr: `الطالب ينتمي إلى ${student.className}، وليس ${section} - ${grade}`,
          student
        };
      }
    }

    // Step 4: Check for duplicate attendance
    const { data: existing, error: checkError } = await supabase
      .from('attendance_logs')
      .select('id')
      .eq('session_id', currentSessionId)
      .eq('student_id', student.id)
      .single();

    if (existing && !checkError) {
      return {
        ok: true,
        result: 'already_recorded',
        message: 'Attendance already recorded for this student',
        messageAr: 'تم تسجيل الحضور مسبقاً لهذا الطالب',
        student,
        data: { sessionId: currentSessionId }
      };
    }

    // Step 5: Record attendance
    const { data: attendanceLog, error: attendanceError } = await supabase
      .from('attendance_logs')
      .insert({
        school_id: schoolId,
        session_id: currentSessionId,
        student_id: student.id,
        status: 'present',
        scanned_at: new Date().toISOString(),
        scanned_by: teacherId,
        scan_method: 'qr_code',
        card_id: null // Will be populated if using student_cards
      })
      .select()
      .single();

    if (attendanceError || !attendanceLog) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to record attendance',
        messageAr: 'فشل تسجيل الحضور',
        student
      };
    }

    // Step 6: Update session counts (using direct update instead of RPC)
    if (currentSessionId) {
      const { data: sessionStats } = await supabase
        .from('attendance_logs')
        .select('status')
        .eq('session_id', currentSessionId);

      if (sessionStats) {
        const presentCount = sessionStats.filter(log => log.status === 'present').length;
        const absentCount = sessionStats.filter(log => log.status === 'absent').length;
        const lateCount = sessionStats.filter(log => log.status === 'late').length;

        await supabase
          .from('scan_sessions')
          .update({
            present_count: presentCount,
            absent_count: absentCount,
            late_count: lateCount,
            total_scanned: sessionStats.length
          })
          .eq('id', currentSessionId);
      }
    }

    // Step 7: Log scan event
    await supabase.from('attendance_scan_logs').insert({
      school_id: schoolId,
      session_id: currentSessionId,
      teacher_id: teacherId,
      card_id: null,
      raw_payload: rawPayload,
      result: 'success',
      message: 'Attendance recorded successfully',
      created_at: new Date().toISOString()
    });

    return {
      ok: true,
      result: 'attendance_recorded',
      message: 'Attendance recorded successfully',
      messageAr: 'تم تسجيل الحضور بنجاح',
      student,
      data: {
        sessionId: currentSessionId,
        attendanceLogId: attendanceLog.id
      }
    };

  } catch (error) {
    console.error('Attendance scan error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ غير متوقع'
    };
  }
}

function getArabicMessage(result: string): string {
  const messages: Record<string, string> = {
    invalid_qr: 'رمز QR غير صالح',
    student_not_found: 'الطالب غير موجود',
    card_not_found: 'البطاقة غير موجودة',
    card_inactive: 'البطاقة غير نشطة',
    wrong_school: 'الطالب ينتمي لمدرسة أخرى',
    wrong_class: 'الطالب ليس ضمن هذه الحصة',
    already_recorded: 'تم تسجيل الحضور مسبقاً',
    session_not_found: 'جلسة الحضور غير موجودة',
    unauthorized: 'غير مصرح',
    error: 'حدث خطأ'
  };

  return messages[result] || 'حدث خطأ';
}
