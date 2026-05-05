/**
 * EXIT REQUEST SCANNER ACTION
 * Manages student exit requests with proper timer logic
 * 
 * CRITICAL RULE: Timer starts ONLY when teacher clicks "الطالب خرج من عندي"
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQR } from '../qr-resolution';
import type { ScanResponse } from '../types';

export interface CreateExitParams {
  rawPayload?: string;
  studentId?: number;
  teacherId: string;
  schoolId: string;
  destinationId?: string;
  reason?: string;
  takeForTask?: boolean; // If true, creates pending_with_teacher status
}

export interface ReleaseStudentParams {
  exitRequestId: string;
  teacherId: string;
  schoolId: string;
  durationMinutes?: number; // Default 5 minutes
}

export interface MarkReturnedParams {
  exitRequestId: string;
  teacherId: string;
  schoolId: string;
  verificationMethod?: 'qr_scan' | 'manual_button';
}

/**
 * Create exit request (either normal or "take for task")
 */
export async function createExitRequest(
  params: CreateExitParams
): Promise<ScanResponse> {
  try {
    const supabase = await createClient();
    const {
      rawPayload,
      studentId: providedStudentId,
      teacherId,
      schoolId,
      destinationId,
      reason,
      takeForTask = false
    } = params;

    let studentId = providedStudentId;

    // If QR provided, resolve student
    if (rawPayload) {
      const resolution = await resolveStudentFromCardQR(rawPayload, schoolId);

      if (!resolution.ok) {
        return {
          ok: false,
          result: resolution.result as any,
          message: resolution.message,
          messageAr: getArabicMessage(resolution.result as any)
        };
      }

      studentId = resolution.student.id;
    }

    if (!studentId) {
      return {
        ok: false,
        result: 'error',
        message: 'Student ID is required',
        messageAr: 'معرف الطالب مطلوب'
      };
    }

    // Check for existing active exit
    const { data: existingExit } = await supabase
      .from('exit_requests')
      .select('id, status')
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .in('status', ['pending', 'approved', 'overdue'])
      .single();

    if (existingExit) {
      return {
        ok: false,
        result: 'error',
        message: 'Student already has an active exit request',
        messageAr: 'الطالب لديه تصريح خروج نشط بالفعل'
      };
    }

    const now = new Date();

    // Create exit request
    const exitData: any = {
      school_id: schoolId,
      student_id: studentId,
      requested_by: teacherId,
      requested_at: now.toISOString(),
      destination_id: destinationId,
      reason: reason || (takeForTask ? 'مهمة مع المعلم' : null),
      status: 'pending',
      exit_responsibility_status: takeForTask ? 'pending_with_teacher' : 'original_teacher',
      original_teacher_id: teacherId,
      current_responsible_teacher_id: teacherId,
      // CRITICAL: Do NOT set these if takeForTask is true
      expected_return_at: takeForTask ? null : new Date(now.getTime() + 5 * 60 * 1000).toISOString(),
      expected_duration_minutes: takeForTask ? null : 5
    };

    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .insert(exitData)
      .select()
      .single();

    if (exitError || !exitRequest) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to create exit request',
        messageAr: 'فشل إنشاء تصريح الخروج'
      };
    }

    // Create notification if needed
    if (!takeForTask && destinationId === 'student_affairs') {
      await supabase.from('exit_notifications').insert({
        school_id: schoolId,
        exit_request_id: exitRequest.id,
        student_id: studentId,
        notification_type: 'exit_created',
        priority: 'normal',
        title_en: 'Student exit to Student Affairs',
        title_ar: 'خروج طالب لشؤون الطلاب',
        message_en: `Student has been sent to Student Affairs`,
        message_ar: `تم إرسال الطالب لشؤون الطلاب`
      });
    }

    return {
      ok: true,
      result: 'exit_created',
      message: takeForTask 
        ? 'Student taken for task (timer not started)'
        : 'Exit request created successfully',
      messageAr: takeForTask
        ? 'تم أخذ الطالب لمهمة (لم يبدأ العد التنازلي)'
        : 'تم إنشاء تصريح الخروج بنجاح',
      data: {
        exitRequestId: exitRequest.id,
        status: exitRequest.status,
        takeForTask
      }
    };

  } catch (error) {


    console.error('Create exit request error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ غير متوقع'
    };
  }
}

/**
 * Release student from teacher (start 5-minute timer)
 * CRITICAL: This is when the timer actually starts
 */
export async function releaseStudentFromTeacher(
  params: ReleaseStudentParams
): Promise<ScanResponse> {
  try {
    const supabase = await createClient();
    const {
      exitRequestId,
      teacherId,
      schoolId,
      durationMinutes = 5
    } = params;

    // Get exit request
    const { data: exitRequest, error: fetchError } = await supabase
      .from('exit_requests')
      .select('*')
      .eq('id', exitRequestId)
      .eq('school_id', schoolId)
      .single();

    if (fetchError || !exitRequest) {
      return {
        ok: false,
        result: 'error',
        message: 'Exit request not found',
        messageAr: 'تصريح الخروج غير موجود'
      };
    }

    // Verify teacher is responsible
    if (exitRequest.current_responsible_teacher_id !== teacherId && 
        exitRequest.original_teacher_id !== teacherId) {
      return {
        ok: false,
        result: 'unauthorized',
        message: 'You are not responsible for this exit request',
        messageAr: 'أنت لست مسؤولاً عن تصريح الخروج هذا'
      };
    }

    // Verify status is pending_with_teacher
    if (exitRequest.exit_responsibility_status !== 'pending_with_teacher') {
      return {
        ok: false,
        result: 'error',
        message: 'Exit request is not in pending_with_teacher status',
        messageAr: 'تصريح الخروج ليس في حالة الانتظار مع المعلم'
      };
    }

    const now = new Date();
    const expectedReturnAt = new Date(now.getTime() + durationMinutes * 60 * 1000);

    // Update exit request - START THE TIMER
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'approved',
        exit_responsibility_status: 'original_teacher',
        approved_at: now.toISOString(),
        approved_by: teacherId,
        expected_return_at: expectedReturnAt.toISOString(),
        expected_duration_minutes: durationMinutes,
        updated_at: now.toISOString()
      })
      .eq('id', exitRequestId);

    if (updateError) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to release student',
        messageAr: 'فشل إطلاق الطالب'
      };
    }

    return {
      ok: true,
      result: 'exit_updated',
      message: `Student released. Expected return in ${durationMinutes} minutes`,
      messageAr: `تم إطلاق الطالب. الرجوع المتوقع خلال ${durationMinutes} دقيقة`,
      data: {
        exitRequestId,
        expectedReturnAt: expectedReturnAt.toISOString(),
        durationMinutes
      }
    };

  } catch (error) {


    console.error('Release student error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ غير متوقع'
    };
  }
}

/**
 * Mark student as returned
 */
export async function markStudentReturned(
  params: MarkReturnedParams
): Promise<ScanResponse> {
  try {
    const supabase = await createClient();
    const {
      exitRequestId,
      teacherId,
      schoolId,
      verificationMethod = 'manual_button'
    } = params;

    // Get exit request
    const { data: exitRequest, error: fetchError } = await supabase
      .from('exit_requests')
      .select('*')
      .eq('id', exitRequestId)
      .eq('school_id', schoolId)
      .single();

    if (fetchError || !exitRequest) {
      return {
        ok: false,
        result: 'error',
        message: 'Exit request not found',
        messageAr: 'تصريح الخروج غير موجود'
      };
    }

    const now = new Date();
    const expectedReturnAt = exitRequest.expected_return_at ? new Date(exitRequest.expected_return_at) : null;
    const actualDurationMinutes = exitRequest.requested_at 
      ? Math.floor((now.getTime() - new Date(exitRequest.requested_at).getTime()) / (60 * 1000))
      : null;

    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'returned',
        returned_at: now.toISOString(),
        return_verified_by: teacherId,
        return_verification_method: verificationMethod,
        actual_duration_minutes: actualDurationMinutes,
        updated_at: now.toISOString()
      })
      .eq('id', exitRequestId);

    if (updateError) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to mark student as returned',
        messageAr: 'فشل تسجيل رجوع الطالب'
      };
    }

    // Check if was overdue
    const wasOverdue = expectedReturnAt && now > expectedReturnAt;

    return {
      ok: true,
      result: 'exit_updated',
      message: wasOverdue 
        ? `Student returned (was ${Math.floor((now.getTime() - expectedReturnAt.getTime()) / (60 * 1000))} minutes late)`
        : 'Student returned successfully',
      messageAr: wasOverdue
        ? `تم رجوع الطالب (كان متأخراً ${Math.floor((now.getTime() - expectedReturnAt!.getTime()) / (60 * 1000))} دقيقة)`
        : 'تم رجوع الطالب بنجاح',
      data: {
        exitRequestId,
        returnedAt: now.toISOString(),
        wasOverdue,
        actualDurationMinutes
      }
    };

  } catch (error) {


    console.error('Mark returned error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ غير متوقع'
    };
  }
}

/**
 * Cancel exit request
 */
export async function cancelExitRequest(
  exitRequestId: string,
  teacherId: string,
  schoolId: string
): Promise<ScanResponse> {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from('exit_requests')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', exitRequestId)
      .eq('school_id', schoolId);

    if (error) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to cancel exit request',
        messageAr: 'فشل إلغاء تصريح الخروج'
      };
    }

    return {
      ok: true,
      result: 'exit_updated',
      message: 'Exit request cancelled',
      messageAr: 'تم إلغاء تصريح الخروج'
    };

  } catch (error) {


    console.error('Cancel exit error:', error);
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
    unauthorized: 'غير مصرح',
    error: 'حدث خطأ'
  };

  return messages[result] || 'حدث خطأ';
}
