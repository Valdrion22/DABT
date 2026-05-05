/**
 * REFERRAL TO STUDENT AFFAIRS ACTION
 * Creates referrals when students are found outside without permission or overdue
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { ScanResponse } from '../types';

export type ReferralReason =
  | 'unauthorized_out_of_class' // No permission
  | 'overdue_return' // Late return
  | 'suspected_escape' // Possible escape
  | 'repeated_exit' // Too many exits
  | 'behavior_issue'; // Behavior problem

export interface ReferStudentParams {
  studentId: number;
  schoolId: string;
  referredByUserId: string;
  reason: ReferralReason;
  reasonDetails?: string;
  location?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  sourceScanId?: string;
  movementPassId?: string;
  note?: string;
}

/**
 * Create referral to Student Affairs
 */
export async function referStudentToStudentAffairs(
  params: ReferStudentParams
): Promise<ScanResponse> {
  try {
    const supabase = await createClient();
    const {
      studentId,
      schoolId,
      referredByUserId,
      reason,
      reasonDetails,
      location,
      priority = 'medium',
      sourceScanId,
      movementPassId,
      note
    } = params;

    const now = new Date();
    const expectedArrivalAt = new Date(now.getTime() + 3 * 60 * 1000); // 3 minutes

    // Create referral
    const { data: referral, error: referralError } = await supabase
      .from('student_affairs_referrals')
      .insert({
        school_id: schoolId,
        student_id: studentId,
        referred_by_user_id: referredByUserId,
        reason: reason,
        reason_details: reasonDetails || getReasonDetails(reason),
        location: location,
        priority: priority,
        status: 'pending_arrival',
        referred_at: now.toISOString(),
        expected_arrival_at: expectedArrivalAt.toISOString()
      })
      .select()
      .single();

    if (referralError || !referral) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to create referral',
        messageAr: 'فشل إنشاء الإحالة'
      };
    }

    // Create notification for Student Affairs
    await supabase.from('student_affairs_notifications').insert({
      school_id: schoolId,
      student_id: studentId,
      notification_type: reason === 'overdue_return' ? 'exit_to_office' : 'behavior_level_3',
      related_entity_type: 'student_affairs_referral',
      related_entity_id: referral.id,
      title: getReferralTitle(reason, false),
      title_ar: getReferralTitle(reason, true),
      message: getReferralMessage(reason, false),
      message_ar: getReferralMessage(reason, true),
      severity: priority === 'urgent' ? 'critical' : priority === 'high' ? 'high' : 'medium',
      is_read: false,
      is_resolved: false
    });

    // Create student event
    await supabase.from('student_events').insert({
      school_id: schoolId,
      student_id: studentId,
      event_type: 'admin_referral',
      event_subtype: reason,
      event_timestamp: now.toISOString(),
      title: 'Referred to Student Affairs',
      title_ar: 'تم الإحالة لشؤون الطلاب',
      description: reasonDetails || getReasonDetails(reason),
      description_ar: reasonDetails || getReasonDetailsAr(reason),
      related_entity_type: 'student_affairs_referral',
      related_entity_id: referral.id,
      actor_id: referredByUserId,
      status: 'pending',
      severity: priority === 'urgent' ? 'critical' : priority === 'high' ? 'high' : 'medium'
    });

    return {
      ok: true,
      result: 'student_resolved',
      message: 'Student referred to Student Affairs successfully',
      messageAr: 'تم إحالة الطالب لشؤون الطلاب بنجاح',
      data: {
        referralId: referral.id,
        expectedArrivalAt: expectedArrivalAt.toISOString(),
        priority
      }
    };

  } catch (error) {


    console.error('Referral error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ غير متوقع'
    };
  }
}

function getReasonDetails(reason: ReferralReason): string {
  const details: Record<ReferralReason, string> = {
    unauthorized_out_of_class: 'Student found outside class without permission',
    overdue_return: 'Student late returning from exit',
    suspected_escape: 'Student suspected of leaving without permission',
    repeated_exit: 'Student has too many exit requests',
    behavior_issue: 'Student behavior requires administrative attention'
  };

  return details[reason];
}

function getReasonDetailsAr(reason: ReferralReason): string {
  const details: Record<ReferralReason, string> = {
    unauthorized_out_of_class: 'تم العثور على الطالب خارج الصف بدون تصريح',
    overdue_return: 'الطالب متأخر عن الرجوع من الخروج',
    suspected_escape: 'يشتبه في مغادرة الطالب بدون تصريح',
    repeated_exit: 'الطالب لديه عدد كبير من طلبات الخروج',
    behavior_issue: 'سلوك الطالب يتطلب اهتمام إداري'
  };

  return details[reason];
}

function getReferralTitle(reason: ReferralReason, arabic: boolean): string {
  if (arabic) {
    const titles: Record<ReferralReason, string> = {
      unauthorized_out_of_class: 'خروج بدون تصريح',
      overdue_return: 'تأخر عن الرجوع',
      suspected_escape: 'اشتباه في هروب',
      repeated_exit: 'خروج متكرر',
      behavior_issue: 'مشكلة سلوكية'
    };
    return titles[reason];
  } else {
    const titles: Record<ReferralReason, string> = {
      unauthorized_out_of_class: 'Unauthorized Exit',
      overdue_return: 'Late Return',
      suspected_escape: 'Suspected Escape',
      repeated_exit: 'Repeated Exits',
      behavior_issue: 'Behavior Issue'
    };
    return titles[reason];
  }
}

function getReferralMessage(reason: ReferralReason, arabic: boolean): string {
  if (arabic) {
    const messages: Record<ReferralReason, string> = {
      unauthorized_out_of_class: 'طالب تم العثور عليه خارج الصف بدون تصريح خروج نشط',
      overdue_return: 'طالب متأخر عن وقت الرجوع المتوقع',
      suspected_escape: 'طالب يشتبه في مغادرته المدرسة بدون تصريح',
      repeated_exit: 'طالب لديه عدد كبير من طلبات الخروج',
      behavior_issue: 'طالب يحتاج إلى متابعة إدارية بسبب مشكلة سلوكية'
    };
    return messages[reason];
  } else {
    const messages: Record<ReferralReason, string> = {
      unauthorized_out_of_class: 'Student found outside class without active exit request',
      overdue_return: 'Student late returning from exit',
      suspected_escape: 'Student suspected of leaving school without permission',
      repeated_exit: 'Student has excessive exit requests',
      behavior_issue: 'Student requires administrative follow-up for behavior issue'
    };
    return messages[reason];
  }
}
