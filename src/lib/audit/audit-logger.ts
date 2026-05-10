/**
 * Audit Logging Utilities
 * Log security-relevant events to audit_logs table
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export type AuditAction =
  | 'exit_auto_approved'
  | 'exit_random_check_triggered'
  | 'exit_random_check_bypassed'
  | 'exit_school_hours_blocked'
  | 'exit_concurrent_blocked'
  | 'behavior_workflow_blocked'
  | 'rate_limit_exceeded'
  | 'health_card_expired_blocked'
  | 'referral_arrival_verified';

export interface AuditLogEntry {
  action: AuditAction;
  entityType: 'exit_request' | 'behavior_incident' | 'administrative_referral' | 'health_card';
  entityId: string | number;
  userId: string;
  schoolId: string;
  metadata?: Record<string, any>;
  description?: string;
  descriptionAr?: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Log an audit event
 */
export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  try {
    const supabase = await createClient();

    // Get user info for context
    const { data: user } = await supabase
      .from('profiles')
      .select('id, email, active_role, full_name_en, full_name_ar')
      .eq('auth_user_id', entry.userId)
      .single();

    await supabase.from('audit_logs').insert({
      school_id: entry.schoolId,
      actor_profile_id: user?.id ?? null,
      action: entry.action,
      entity_table: entry.entityType,
      entity_id: UUID_RE.test(String(entry.entityId)) ? String(entry.entityId) : null,
      new_values: {
        entity_id: String(entry.entityId),
        user_email: user?.email,
        user_role: user?.active_role,
        metadata: entry.metadata || {},
        description: entry.description,
        description_ar: entry.descriptionAr,
      },
    });
  } catch (error) {
    // Don't throw - audit logging should never break the main flow
    console.error('Failed to log audit event:', error);
  }
}

/**
 * Log exit auto-approval
 */
export async function logExitAutoApproval(
  exitId: string,
  studentId: string,
  teacherId: string,
  schoolId: string,
  metadata: {
    destinationId: string;
    durationMinutes: number;
    requiresScanReturn: boolean;
  }
): Promise<void> {
  await logAuditEvent({
    action: 'exit_auto_approved',
    entityType: 'exit_request',
    entityId: exitId,
    userId: teacherId,
    schoolId,
    metadata: {
      student_id: studentId,
      ...metadata,
    },
    description: `Exit request auto-approved for student ${studentId}`,
    descriptionAr: `تمت الموافقة التلقائية على طلب الخروج للطالب ${studentId}`,
  });
}

/**
 * Log random check outcome
 */
export async function logRandomCheckOutcome(
  exitId: string,
  studentId: string,
  teacherId: string,
  schoolId: string,
  triggered: boolean
): Promise<void> {
  await logAuditEvent({
    action: triggered ? 'exit_random_check_triggered' : 'exit_random_check_bypassed',
    entityType: 'exit_request',
    entityId: exitId,
    userId: teacherId,
    schoolId,
    metadata: {
      student_id: studentId,
      random_check_triggered: triggered,
    },
    description: triggered
      ? `Random check triggered for exit ${exitId} - QR scan required`
      : `Random check bypassed for exit ${exitId} - manual return allowed`,
    descriptionAr: triggered
      ? `تم تفعيل الفحص العشوائي للخروج ${exitId} - مطلوب مسح QR`
      : `تم تجاوز الفحص العشوائي للخروج ${exitId} - مسموح بالعودة اليدوية`,
  });
}

/**
 * Log expired health card block
 */
export async function logExpiredHealthCardBlock(
  studentId: string,
  teacherId: string,
  schoolId: string,
  healthCardId: string
): Promise<void> {
  await logAuditEvent({
    action: 'health_card_expired_blocked',
    entityType: 'health_card',
    entityId: healthCardId,
    userId: teacherId,
    schoolId,
    metadata: {
      student_id: studentId,
    },
    description: `Exit blocked - health card expired for student ${studentId}`,
    descriptionAr: `تم حظر الخروج - بطاقة صحية منتهية الصلاحية للطالب ${studentId}`,
  });
}

/**
 * Log concurrent exit block
 */
export async function logConcurrentExitBlock(
  studentId: string,
  teacherId: string,
  schoolId: string,
  activeExitId: string
): Promise<void> {
  await logAuditEvent({
    action: 'exit_concurrent_blocked',
    entityType: 'exit_request',
    entityId: activeExitId,
    userId: teacherId,
    schoolId,
    metadata: {
      student_id: studentId,
    },
    description: `Exit blocked - student ${studentId} already has active exit`,
    descriptionAr: `تم حظر الخروج - الطالب ${studentId} لديه خروج نشط بالفعل`,
  });
}

/**
 * Log school hours validation block
 */
export async function logSchoolHoursBlock(
  studentId: string,
  teacherId: string,
  schoolId: string,
  metadata: {
    expectedReturnAt: string;
    schoolEndTime: string;
    remainingMinutes?: number;
  }
): Promise<void> {
  await logAuditEvent({
    action: 'exit_school_hours_blocked',
    entityType: 'exit_request',
    entityId: `student_${studentId}`,
    userId: teacherId,
    schoolId,
    metadata: {
      student_id: studentId,
      ...metadata,
    },
    description: `Exit blocked - extends beyond school hours (ends at ${metadata.schoolEndTime})`,
    descriptionAr: `تم حظر الخروج - يمتد إلى ما بعد ساعات المدرسة (ينتهي في ${metadata.schoolEndTime})`,
  });
}

/**
 * Log behavior workflow violation
 */
export async function logBehaviorWorkflowBlock(
  incidentId: number,
  userId: string,
  schoolId: string,
  metadata: {
    currentStatus: string;
    attemptedStatus: string;
  }
): Promise<void> {
  await logAuditEvent({
    action: 'behavior_workflow_blocked',
    entityType: 'behavior_incident',
    entityId: incidentId,
    userId,
    schoolId,
    metadata,
    description: `Workflow violation - cannot transition from ${metadata.currentStatus} to ${metadata.attemptedStatus}`,
    descriptionAr: `انتهاك سير العمل - لا يمكن الانتقال من ${metadata.currentStatus} إلى ${metadata.attemptedStatus}`,
  });
}

/**
 * Log rate limit exceeded
 */
export async function logRateLimitExceeded(
  userId: string,
  schoolId: string,
  namespace: string,
  metadata: {
    limit: number;
    windowSeconds: number;
  }
): Promise<void> {
  await logAuditEvent({
    action: 'rate_limit_exceeded',
    entityType: 'exit_request', // Generic, could be any entity
    entityId: `rate_limit_${namespace}`,
    userId,
    schoolId,
    metadata: {
      namespace,
      ...metadata,
    },
    description: `Rate limit exceeded for ${namespace} (${metadata.limit} requests per ${metadata.windowSeconds}s)`,
    descriptionAr: `تم تجاوز حد المعدل لـ ${namespace} (${metadata.limit} طلب لكل ${metadata.windowSeconds} ثانية)`,
  });
}

/**
 * Log referral arrival verification
 */
export async function logReferralArrival(
  referralId: string,
  studentId: number,
  verifiedBy: string,
  schoolId: string,
  metadata: {
    method: 'qr_scan' | 'manual';
    travelTimeMinutes: number;
  }
): Promise<void> {
  await logAuditEvent({
    action: 'referral_arrival_verified',
    entityType: 'administrative_referral',
    entityId: referralId,
    userId: verifiedBy,
    schoolId,
    metadata: {
      student_id: studentId,
      ...metadata,
    },
    description: `Referral arrival verified via ${metadata.method} (travel time: ${metadata.travelTimeMinutes} min)`,
    descriptionAr: `تم التحقق من وصول الإحالة عبر ${metadata.method} (وقت السفر: ${metadata.travelTimeMinutes} دقيقة)`,
  });
}
