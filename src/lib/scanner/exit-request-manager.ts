/**
 * Exit Request Manager
 * Handles exit request creation and management with special timer logic
 * 
 * CRITICAL TIMER LOGIC:
 * When teacher clicks "أخذ الطالب لمهمة" (Take student for task):
 * 1. Create `pending_with_teacher` status
 * 2. Do NOT start timer yet
 * 3. Show button: "الطالب خرج من عندي" (Student left from me)
 * 4. Only when clicked: set `opened_at = now`, `expected_return_at = now + 5 minutes`, `status = outside`
 * 5. Then 5-minute countdown begins
 */

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from './qr-resolver';

export interface ExitRequestContext {
  teacherId: string;
  schoolId: string;
  destinationId: string;
  reason?: string;
  isEmergency?: boolean;
  expectedDurationMinutes?: number;
}

export interface ExitRequestResult {
  ok: boolean;
  result:
    | 'exit_created'
    | 'exit_started'
    | 'exit_returned'
    | 'already_outside'
    | 'invalid_qr'
    | 'student_not_found'
    | 'destination_not_found'
    | 'error';
  message: string;
  messageAr: string;
  student?: {
    id: number;
    name: string;
    nameAr: string;
    className: string;
    photoUrl?: string;
  };
  exitRequest?: {
    id: string;
    status: string;
    destinationName: string;
    destinationNameAr: string;
    expectedReturnAt?: string;
    expectedDurationMinutes?: number;
  };
}

/**
 * Create exit request (pending_with_teacher status)
 * Timer does NOT start yet
 */
export async function createExitRequest(
  rawPayload: string,
  context: ExitRequestContext
): Promise<ExitRequestResult> {
  try {
    const supabase = await createClient();
    
    // Resolve student
    const resolution = await resolveStudentFromCardQr(rawPayload, context.schoolId);
    
    if (!resolution.ok || !resolution.student) {
      return {
        ok: false,
        result: resolution.result as any,
        message: resolution.message,
        messageAr: 'خطأ في قراءة البطاقة',
      };
    }
    
    const student = resolution.student;
    
    // Check if student already has active exit
    const { data: existingExit } = await supabase
      .from('exit_requests')
      .select('id, status')
      .eq('student_id', student.id)
      .eq('school_id', context.schoolId)
      .in('status', ['pending', 'approved', 'outside', 'overdue'])
      .single();
    
    if (existingExit) {
      return {
        ok: false,
        result: 'already_outside',
        message: 'Student already has an active exit request',
        messageAr: 'الطالب لديه طلب خروج نشط بالفعل',
        student: {
          id: student.id,
          name: student.name,
          nameAr: student.nameAr,
          className: student.className,
          photoUrl: student.photoUrl,
        },
      };
    }
    
    // Get destination details
    const { data: destination, error: destError } = await supabase
      .from('exit_destinations')
      .select('id, name_en, name_ar, default_duration_minutes')
      .eq('id', context.destinationId)
      .eq('is_active', true)
      .single();
    
    if (destError || !destination) {
      return {
        ok: false,
        result: 'destination_not_found',
        message: 'Destination not found or inactive',
        messageAr: 'الوجهة غير موجودة أو غير نشطة',
      };
    }
    
    // Get health card if exists (for extra time)
    const { data: healthCard } = await supabase
      .from('health_cards')
      .select('extra_time_minutes')
      .eq('student_id', student.id)
      .eq('school_id', context.schoolId)
      .eq('is_active', true)
      .gte('expires_at', new Date().toISOString())
      .single();
    
    const baseMinutes = context.expectedDurationMinutes || destination.default_duration_minutes || 5;
    const extraMinutes = healthCard?.extra_time_minutes || 0;
    const totalMinutes = baseMinutes + extraMinutes;
    
    // Create exit request with pending_with_teacher status
    // Timer does NOT start yet!
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .insert({
        school_id: context.schoolId,
        student_id: student.id,
        requested_by: context.teacherId,
        original_teacher_id: context.teacherId,
        current_responsible_teacher_id: context.teacherId,
        destination_id: context.destinationId,
        reason: context.reason || 'Teacher-initiated exit',
        is_emergency: context.isEmergency || false,
        expected_duration_minutes: totalMinutes,
        status: 'pending', // Will change to 'outside' when teacher clicks "Student left"
        requested_at: new Date().toISOString(),
        // Note: expected_return_at is NOT set yet - will be set when status changes to 'outside'
      })
      .select('id, status')
      .single();
    
    if (exitError || !exitRequest) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to create exit request',
        messageAr: 'فشل في إنشاء طلب الخروج',
      };
    }
    
    return {
      ok: true,
      result: 'exit_created',
      message: `Exit request created. Student is with teacher. Click "Student Left" to start timer.`,
      messageAr: `تم إنشاء طلب الخروج. الطالب مع المعلم. اضغط "الطالب خرج من عندي" لبدء المؤقت.`,
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
      },
      exitRequest: {
        id: exitRequest.id,
        status: exitRequest.status!,
        destinationName: destination.name_en,
        destinationNameAr: destination.name_ar,
        expectedDurationMinutes: totalMinutes,
      },
    };
  } catch (error) {

    console.error('Exit request creation error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء إنشاء طلب الخروج',
    };
  }
}

/**
 * Start exit timer (change status from pending to outside)
 * This is called when teacher clicks "الطالب خرج من عندي" (Student left from me)
 */
export async function startExitTimer(
  exitRequestId: string,
  teacherId: string,
  schoolId: string
): Promise<ExitRequestResult> {
  try {
    const supabase = await createClient();
    
    // Get exit request
    const { data: exitRequest, error: fetchError } = await supabase
      .from('exit_requests')
      .select(`
        id,
        student_id,
        status,
        expected_duration_minutes,
        destination_id,
        exit_destinations:destination_id (
          name_en,
          name_ar
        ),
        students:student_id (
          id,
          full_name_en,
          full_name_ar,
          grade,
          section,
          photo_url
        )
      `)
      .eq('id', exitRequestId)
      .eq('school_id', schoolId)
      .single();
    
    if (fetchError || !exitRequest) {
      return {
        ok: false,
        result: 'error',
        message: 'Exit request not found',
        messageAr: 'طلب الخروج غير موجود',
      };
    }
    
    if (exitRequest.status !== 'pending') {
      return {
        ok: false,
        result: 'error',
        message: 'Exit request is not in pending status',
        messageAr: 'طلب الخروج ليس في حالة الانتظار',
      };
    }
    
    // Get student info
    const studentData = Array.isArray(exitRequest.students) ? exitRequest.students[0] : exitRequest.students;
    const destination = Array.isArray(exitRequest.exit_destinations) ? exitRequest.exit_destinations[0] : exitRequest.exit_destinations;
    
    if (!studentData) {
      return {
        ok: false,
        result: 'error',
        message: 'Student not found',
        messageAr: 'الطالب غير موجود',
      };
    }
    
    // Calculate expected return time
    const now = new Date();
    const expectedReturnAt = new Date(now.getTime() + (exitRequest.expected_duration_minutes || 5) * 60000);
    
    // Update exit request: start timer!
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'outside',
        approved_at: now.toISOString(),
        approved_by: teacherId,
        expected_return_at: expectedReturnAt.toISOString(),
      })
      .eq('id', exitRequestId);
    
    if (updateError) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to start exit timer',
        messageAr: 'فشل في بدء مؤقت الخروج',
      };
    }
    
    return {
      ok: true,
      result: 'exit_started',
      message: `Exit timer started. Student must return by ${expectedReturnAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`,
      messageAr: `بدأ مؤقت الخروج. يجب على الطالب العودة بحلول ${expectedReturnAt.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}`,
      student: {
        id: studentData.id,
        name: studentData.full_name_en,
        nameAr: studentData.full_name_ar,
        className: `${studentData.grade} / ${studentData.section}`,
        photoUrl: studentData.photo_url || undefined,
      },
      exitRequest: {
        id: exitRequest.id,
        status: 'outside',
        destinationName: destination?.name_en || 'Unknown',
        destinationNameAr: destination?.name_ar || 'غير معروف',
        expectedReturnAt: expectedReturnAt.toISOString(),
        expectedDurationMinutes: exitRequest.expected_duration_minutes || 5,
      },
    };
  } catch (error) {

    console.error('Exit timer start error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء بدء مؤقت الخروج',
    };
  }
}

/**
 * Record student return from exit
 */
export async function recordExitReturn(
  rawPayload: string,
  teacherId: string,
  schoolId: string
): Promise<ExitRequestResult> {
  try {
    const supabase = await createClient();
    
    // Resolve student
    const resolution = await resolveStudentFromCardQr(rawPayload, schoolId);
    
    if (!resolution.ok || !resolution.student) {
      return {
        ok: false,
        result: resolution.result as any,
        message: resolution.message,
        messageAr: 'خطأ في قراءة البطاقة',
      };
    }
    
    const student = resolution.student;
    
    // Find active exit
    const { data: activeExit, error: fetchError } = await supabase
      .from('exit_requests')
      .select(`
        id,
        status,
        expected_return_at,
        destination_id,
        exit_destinations:destination_id (
          name_en,
          name_ar
        )
      `)
      .eq('student_id', student.id)
      .eq('school_id', schoolId)
      .in('status', ['outside', 'approved', 'overdue'])
      .order('requested_at', { ascending: false })
      .limit(1)
      .single();
    
    if (fetchError || !activeExit) {
      return {
        ok: false,
        result: 'error',
        message: 'No active exit found for this student',
        messageAr: 'لا يوجد خروج نشط لهذا الطالب',
        student: {
          id: student.id,
          name: student.name,
          nameAr: student.nameAr,
          className: student.className,
          photoUrl: student.photoUrl,
        },
      };
    }
    
    const destination = Array.isArray(activeExit.exit_destinations) ? activeExit.exit_destinations[0] : activeExit.exit_destinations;
    
    const now = new Date();
    const expectedReturn = new Date(activeExit.expected_return_at!);
    const actualDurationMinutes = Math.floor((now.getTime() - new Date(activeExit.expected_return_at!).getTime()) / 60000);
    
    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'returned',
        returned_at: now.toISOString(),
        return_verified_by: teacherId,
        return_verification_method: 'qr_scan',
        actual_duration_minutes: actualDurationMinutes,
      })
      .eq('id', activeExit.id);
    
    if (updateError) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to record return',
        messageAr: 'فشل في تسجيل العودة',
      };
    }
    
    const isLate = now > expectedReturn;
    const minutesLate = isLate ? Math.floor((now.getTime() - expectedReturn.getTime()) / 60000) : 0;
    
    return {
      ok: true,
      result: 'exit_returned',
      message: isLate 
        ? `Student returned ${minutesLate} minutes late`
        : 'Student returned on time',
      messageAr: isLate
        ? `عاد الطالب متأخراً ${minutesLate} دقيقة`
        : 'عاد الطالب في الوقت المحدد',
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
      },
      exitRequest: {
        id: activeExit.id,
        status: 'returned',
        destinationName: destination?.name_en || 'Unknown',
        destinationNameAr: destination?.name_ar || 'غير معروف',
      },
    };
  } catch (error) {

    console.error('Exit return recording error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء تسجيل العودة',
    };
  }
}
