/**
 * HALLWAY CHECKER SCANNER ACTION
 * Checks student status and expected location
 * Most important scanner for school safety
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQR } from '../qr-resolution';
import type { StudentStatusResponse, ScanAction, ExpectedLocation, MovementStatus, HealthPrivileges } from '../types';

export interface HallwayCheckParams {
  rawPayload: string;
  actorUserId: string;
  schoolId: string;
  scanLocation?: string;
}

export async function checkStudentStatusFromQR(
  params: HallwayCheckParams
): Promise<StudentStatusResponse> {
  try {
    const supabase = await createClient();
    const { rawPayload, actorUserId, schoolId, scanLocation } = params;
    const now = new Date();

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

    // Step 2: Check active exit request
    const { data: activeExit } = await supabase
      .from('exit_requests')
      .select(`
        id,
        status,
        destination_id,
        requested_at,
        expected_return_at,
        exit_responsibility_status,
        original_teacher_id,
        current_responsible_teacher_id,
        exit_destinations (
          name_ar,
          name_en
        ),
        users:requested_by (
          full_name_ar
        )
      `)
      .eq('student_id', student.id)
      .eq('school_id', schoolId)
      .in('status', ['pending', 'approved', 'overdue'])
      .order('requested_at', { ascending: false })
      .limit(1)
      .single();

    // Step 3: Get expected location from schedule
    const { data: expectedLocationData } = await supabase
      .rpc('get_student_expected_location', {
        p_student_id: student.id,
        p_school_id: schoolId,
        p_check_time: now.toISOString()
      });

    const expectedLocation: ExpectedLocation = parseExpectedLocation(expectedLocationData);

    // Step 4: Check health privileges
    const { data: healthCard } = await supabase
      .from('health_cards')
      .select('*')
      .eq('student_id', student.id)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .is('deleted_at', null)
      .single();

    const healthPrivileges: HealthPrivileges | undefined = healthCard ? {
      hasActiveHealthCard: true,
      bathroomAnytime: healthCard.allow_bathroom_any_time,
      extraBathroomTimesPerDay: healthCard.allow_two_extra_bathroom_exits ? 2 : 0,
      allowMultipleExitsWithoutMisuseReport: healthCard.allow_multiple_exits_without_misuse_flag,
      earlyBuildingEntry: healthCard.allow_early_building_entry,
      operationalNote: healthCard.teacher_visible_note,
      cardType: healthCard.card_type,
      expiresAt: healthCard.expires_at
    } : undefined;

    // Step 5: Determine status and actions
    let result: any;
    let message: string;
    let messageAr: string;
    let actions: ScanAction[] = [];
    let movement: MovementStatus | undefined;

    if (activeExit) {
      const destination = Array.isArray(activeExit.exit_destinations)
        ? activeExit.exit_destinations[0]
        : activeExit.exit_destinations;
      // Student has active exit request
      const expectedReturnAt = activeExit.expected_return_at ? new Date(activeExit.expected_return_at) : null;
      const isOverdue = expectedReturnAt && now > expectedReturnAt;
      const remainingSeconds = expectedReturnAt ? Math.max(0, Math.floor((expectedReturnAt.getTime() - now.getTime()) / 1000)) : 0;
      const overdueSeconds = expectedReturnAt && isOverdue ? Math.floor((now.getTime() - expectedReturnAt.getTime()) / 1000) : 0;

      movement = {
        id: activeExit.id,
        status: activeExit.status,
        destinationName: destination?.name_ar,
        destinationNameAr: destination?.name_ar,
        openedByName: (activeExit.users as any)?.full_name_ar,
        openedAt: activeExit.requested_at,
        expectedReturnAt: activeExit.expected_return_at,
        remainingSeconds: isOverdue ? 0 : remainingSeconds,
        overdueSeconds: overdueSeconds || 0,
        source: 'exit_request'
      };

      if (activeExit.exit_responsibility_status === 'pending_with_teacher') {
        // Teacher has student but hasn't released yet
        result = 'pending_with_teacher';
        message = 'Student is with teacher (timer not started)';
        messageAr = 'الطالب مع المعلم (لم يبدأ العد التنازلي)';

        // Only show button to responsible teacher
        if (activeExit.current_responsible_teacher_id === actorUserId || activeExit.original_teacher_id === actorUserId) {
          actions.push({
            id: 'release_student',
            label: 'Student left from me',
            labelAr: 'الطالب خرج من عندي',
            variant: 'primary'
          });
        }

        actions.push({
          id: 'cancel_exit',
          label: 'Cancel',
          labelAr: 'إلغاء',
          variant: 'secondary'
        });

      } else if (isOverdue) {
        // Student is overdue
        result = 'overdue';
        const minutesLate = Math.floor(overdueSeconds / 60);
        message = `Student is ${minutesLate} minutes late returning`;
        messageAr = `الطالب متأخر ${minutesLate} دقيقة عن الرجوع`;

        actions.push({
          id: 'mark_returned',
          label: 'Student returned',
          labelAr: 'تم رجوع الطالب',
          variant: 'primary'
        });

        actions.push({
          id: 'refer_late_return',
          label: 'Refer to Student Affairs (Late Return)',
          labelAr: 'إحالة لشؤون الطلاب بسبب التأخير',
          variant: 'danger',
          requiresConfirmation: true
        });

      } else {
        // Student has permission and is on time
        result = 'outside_with_permission';
        const minutesRemaining = Math.floor(remainingSeconds / 60);
        message = `Student has permission. Expected return in ${minutesRemaining} minutes`;
        messageAr = `الطالب لديه تصريح. الرجوع المتوقع خلال ${minutesRemaining} دقيقة`;

        actions.push({
          id: 'mark_returned',
          label: 'Student returned',
          labelAr: 'تم رجوع الطالب',
          variant: 'primary'
        });

        actions.push({
          id: 'view_details',
          label: 'View details',
          labelAr: 'عرض التفاصيل',
          variant: 'secondary'
        });
      }

    } else if (expectedLocation.type === 'class') {
      // Student should be in class but has no exit request
      result = 'outside_without_permission';
      message = `Student should be in ${expectedLocation.label}`;
      messageAr = `يجب أن يكون الطالب في ${expectedLocation.label}`;

      actions.push({
        id: 'refer_no_permission',
        label: 'Refer to Student Affairs (No Permission)',
        labelAr: 'إحالة لشؤون الطلاب بسبب الخروج بدون تصريح',
        variant: 'danger',
        requiresConfirmation: true
      });

      actions.push({
        id: 'create_exit',
        label: 'Create exit request',
        labelAr: 'إنشاء تصريح خروج',
        variant: 'secondary'
      });

      actions.push({
        id: 'take_for_task',
        label: 'Take student for task',
        labelAr: 'أخذ الطالب لمهمة',
        variant: 'secondary'
      });

    } else if (expectedLocation.type === 'break' || expectedLocation.type === 'free') {
      // Student is not expected in class
      result = 'no_current_class';
      message = 'Student is not currently expected in class';
      messageAr = 'الطالب غير مطلوب في الصف حالياً';

      actions.push({
        id: 'view_profile',
        label: 'View profile',
        labelAr: 'عرض الملف',
        variant: 'secondary'
      });

    } else {
      // Unknown status
      result = 'in_class_expected';
      message = 'Student status unclear';
      messageAr = 'حالة الطالب غير واضحة';

      actions.push({
        id: 'view_profile',
        label: 'View profile',
        labelAr: 'عرض الملف',
        variant: 'secondary'
      });
    }

    // Step 6: Log scan event
    await supabase.from('audit_logs').insert({
      school_id: schoolId,
      actor_profile_id: actorUserId,
      action: 'hallway_check_scan',
      entity_table: 'students',
      entity_id: student.id,
      new_values: {
        scanner_location: scanLocation,
        scan_context: 'hallway_check',
        result,
        actor_user_id: actorUserId,
        timestamp: now.toISOString(),
      }
    });

    return {
      ok: true,
      result,
      message,
      messageAr,
      student,
      expectedPlace: expectedLocation,
      movement,
      healthPrivileges,
      actions
    };

  } catch (error) {


    console.error('Hallway check error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ غير متوقع'
    };
  }
}

function parseExpectedLocation(data: any): ExpectedLocation {
  if (!data) {
    return {
      type: 'unknown',
      label: 'Unknown',
      labelAr: 'غير معروف'
    };
  }

  if (data.type === 'class') {
    return {
      type: 'class',
      label: `${data.subject} - ${data.class_name}`,
      labelAr: `${data.subject} - ${data.class_name}`,
      className: data.class_name,
      subjectName: data.subject,
      roomName: data.room,
      teacherName: data.teacher_name
    };
  }

  if (data.type === 'break') {
    return {
      type: 'break',
      label: data.period_name || 'Break',
      labelAr: data.period_name || 'استراحة'
    };
  }

  if (data.type === 'destination' && data.has_active_exit) {
    return {
      type: 'destination',
      label: data.destination_name || 'Exit destination',
      labelAr: data.destination_name || 'وجهة الخروج'
    };
  }

  return {
    type: 'free',
    label: 'Free time',
    labelAr: 'وقت حر'
  };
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
