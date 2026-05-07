/**
 * Student Affairs Referral Manager
 * Full-featured scanner for student affairs staff
 * Handles referrals, arrivals, and comprehensive student information
 */

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from './qr-resolver';

export interface ReferralContext {
  teacherId: string;
  schoolId: string;
  reason: string;
  reasonDetails?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  location?: string;
  expectedArrivalMinutes?: number;
}

export interface ReferralResult {
  ok: boolean;
  result:
    | 'referral_created'
    | 'arrival_recorded'
    | 'invalid_qr'
    | 'student_not_found'
    | 'error';
  message: string;
  messageAr: string;
  student?: {
    id: string;
    name: string;
    nameAr: string;
    className: string;
    photoUrl?: string;
    studentNumber?: string;
  };
  referral?: {
    id: string;
    status: string;
    priority: string;
    reason: string;
    expectedArrivalAt: string;
    arrivedAt?: string;
    delayMinutes?: number;
  };
  studentProfile?: {
    riskScore?: number;
    riskLevel?: string;
    totalAbsences?: number;
    totalLates?: number;
    totalBehaviorIncidents?: number;
    totalExits?: number;
    hasActiveHealthCard: boolean;
    hasActiveExit: boolean;
  };
}

/**
 * Create student affairs referral from QR scan
 */
export async function createReferral(
  rawPayload: string,
  context: ReferralContext
): Promise<ReferralResult> {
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
    
    // Calculate expected arrival time.
    const now = new Date();
    const expectedArrivalAt = new Date(now.getTime() + (context.expectedArrivalMinutes ?? 5) * 60000);
    
    // Create referral
    const { data: referral, error: referralError } = await supabase
      .from('student_affairs_referrals')
      .insert({
        school_id: context.schoolId,
        student_id: String(student.id),
        referred_by_user_id: context.teacherId,
        reason: context.reason,
        reason_details: context.reasonDetails,
        priority: context.priority || 'medium',
        location: context.location,
        referred_at: now.toISOString(),
        expected_arrival_at: expectedArrivalAt.toISOString(),
        status: 'pending_arrival',
      })
      .select('id, status, priority, reason, expected_arrival_at')
      .single();
    
    if (referralError || !referral) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to create referral',
        messageAr: 'فشل في إنشاء الإحالة',
      };
    }
    
    // Create notification for student affairs
    await supabase.from('student_affairs_notifications').insert({
      school_id: context.schoolId,
      student_id: String(student.id),
      notification_type: 'referral',
      severity: context.priority === 'urgent' ? 'high' : context.priority === 'high' ? 'medium' : 'low',
      title: `Student Referral - ${student.name}`,
      title_ar: `إحالة طالب - ${student.nameAr}`,
      message: context.reason,
      message_ar: context.reason,
      related_entity_type: 'student_affairs_referral',
      related_entity_id: referral.id,
      is_read: false,
      is_resolved: false,
    });
    
    // Create student event
    await supabase.from('student_events').insert({
      school_id: context.schoolId,
      student_id: String(student.id),
      event_type: 'referral',
      event_subtype: 'student_affairs',
      title: 'Referred to Student Affairs',
      title_ar: 'تم الإحالة إلى شؤون الطلاب',
      description: context.reason,
      description_ar: context.reason,
      severity: context.priority === 'urgent' ? 'high' : 'medium',
      status: 'pending',
      actor_id: context.teacherId,
      related_entity_type: 'student_affairs_referral',
      related_entity_id: referral.id,
      event_timestamp: now.toISOString(),
    });
    
    // Get student profile summary
    const { data: profileCache } = await supabase
      .from('student_profile_cache')
      .select('*')
      .eq('student_id', student.id)
      .single();
    
    return {
      ok: true,
      result: 'referral_created',
      message: `Referral created. Student expected to arrive by ${expectedArrivalAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`,
      messageAr: `تم إنشاء الإحالة. من المتوقع وصول الطالب بحلول ${expectedArrivalAt.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}`,
      student: {
        id: String(student.id),
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
        studentNumber: student.studentNumber,
      },
      referral: {
        id: referral.id,
        status: referral.status,
        priority: referral.priority,
        reason: referral.reason,
        expectedArrivalAt: referral.expected_arrival_at,
      },
      studentProfile: profileCache ? {
        riskScore: profileCache.total_behavior_incidents || 0,
        totalAbsences: profileCache.total_absences || 0,
        totalLates: profileCache.total_lates || 0,
        totalBehaviorIncidents: profileCache.total_behavior_incidents || 0,
        totalExits: profileCache.total_exits || 0,
        hasActiveHealthCard: profileCache.has_active_health_card || false,
        hasActiveExit: profileCache.has_active_exit_card || false,
      } : undefined,
    };
  } catch (error) {

    console.error('Referral creation error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء إنشاء الإحالة',
    };
  }
}

/**
 * Record student arrival at student affairs from QR scan
 */
export async function recordReferralArrival(
  rawPayload: string,
  receivedByUserId: string,
  schoolId: string
): Promise<ReferralResult> {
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
    
    // Find pending referral
    const { data: referral, error: fetchError } = await supabase
      .from('student_affairs_referrals')
      .select('id, status, priority, reason, expected_arrival_at, referred_at')
      .eq('student_id', student.id)
      .eq('school_id', schoolId)
      .eq('status', 'pending_arrival')
      .order('referred_at', { ascending: false })
      .limit(1)
      .single();
    
    if (fetchError || !referral) {
      return {
        ok: false,
        result: 'error',
        message: 'No pending referral found for this student',
        messageAr: 'لا توجد إحالة معلقة لهذا الطالب',
        student: {
          id: String(student.id),
          name: student.name,
          nameAr: student.nameAr,
          className: student.className,
          photoUrl: student.photoUrl,
          studentNumber: student.studentNumber,
        },
      };
    }
    
    const now = new Date();
    const expectedArrival = new Date(referral.expected_arrival_at);
    const delayMinutes = Math.floor((now.getTime() - expectedArrival.getTime()) / 60000);
    
    // Update referral
    const { error: updateError } = await supabase
      .from('student_affairs_referrals')
      .update({
        status: 'arrived',
        arrived_at: now.toISOString(),
        received_by_user_id: receivedByUserId,
        delay_minutes: delayMinutes > 0 ? delayMinutes : 0,
      })
      .eq('id', referral.id);
    
    if (updateError) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to record arrival',
        messageAr: 'فشل في تسجيل الوصول',
      };
    }
    
    // Update student event
    await supabase
      .from('student_events')
      .update({
        status: 'in_progress',
      })
      .eq('related_entity_type', 'student_affairs_referral')
      .eq('related_entity_id', referral.id);
    
    const isLate = delayMinutes > 0;
    
    return {
      ok: true,
      result: 'arrival_recorded',
      message: isLate
        ? `Student arrived ${delayMinutes} minutes late`
        : 'Student arrived on time',
      messageAr: isLate
        ? `وصل الطالب متأخراً ${delayMinutes} دقيقة`
        : 'وصل الطالب في الوقت المحدد',
      student: {
        id: String(student.id),
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
        studentNumber: student.studentNumber,
      },
      referral: {
        id: referral.id,
        status: 'arrived',
        priority: referral.priority,
        reason: referral.reason,
        expectedArrivalAt: referral.expected_arrival_at,
        arrivedAt: now.toISOString(),
        delayMinutes: delayMinutes > 0 ? delayMinutes : 0,
      },
    };
  } catch (error) {

    console.error('Arrival recording error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء تسجيل الوصول',
    };
  }
}

/**
 * Get comprehensive student information for student affairs
 */
export async function getStudentComprehensiveInfo(
  rawPayload: string,
  schoolId: string
): Promise<ReferralResult> {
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
    
    // Get comprehensive profile
    const { data: profileCache } = await supabase
      .from('student_profile_cache')
      .select('*')
      .eq('student_id', student.id)
      .single();
    
    // Get risk assessment
    const { data: riskAssessment } = await supabase
      .from('mv_student_risk_assessment')
      .select('*')
      .eq('student_id', student.id)
      .single();
    
    return {
      ok: true,
      result: 'status_checked' as any,
      message: `Student information retrieved successfully`,
      messageAr: `تم استرجاع معلومات الطالب بنجاح`,
      student: {
        id: String(student.id),
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
        studentNumber: student.studentNumber,
      },
      studentProfile: {
        riskScore: riskAssessment?.computed_risk_score || 0,
        riskLevel: riskAssessment?.risk_level || 'low',
        totalAbsences: profileCache?.total_absences || 0,
        totalLates: profileCache?.total_lates || 0,
        totalBehaviorIncidents: profileCache?.total_behavior_incidents || 0,
        totalExits: profileCache?.total_exits || 0,
        hasActiveHealthCard: profileCache?.has_active_health_card || false,
        hasActiveExit: profileCache?.has_active_exit_card || false,
      },
    };
  } catch (error) {

    console.error('Student info retrieval error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء استرجاع معلومات الطالب',
    };
  }
}
