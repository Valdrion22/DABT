/**
 * Health Card Checker
 * Shows health privileges for teachers (operational only for teachers)
 */

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from './qr-resolver';

export interface HealthCardContext {
  teacherId: string;
  schoolId: string;
}

export interface HealthCardResult {
  ok: boolean;
  result:
    | 'health_card_found'
    | 'no_health_card'
    | 'health_card_expired'
    | 'invalid_qr'
    | 'student_not_found'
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
  healthCard?: {
    id: string;
    conditionType: string;
    isActive: boolean;
    expiresAt?: string;
    privileges: {
      allowBathroomAnyTime: boolean;
      allowEarlyDismissal: boolean;
      allowRecessEntry: boolean;
      allowAssemblyEntry: boolean;
      allowEarlyBuildingEntry: boolean;
      allowLeave5MinBeforeRecess: boolean;
      allowLeave5MinBeforeSchoolEnd: boolean;
      allowTwoExtraBathroomExits: boolean;
      allowMultipleExitsWithoutMisuseFlag: boolean;
      lastPeriodBathroomEnabled: boolean;
    };
    timing: {
      extraTimeMinutes: number;
      minExitDurationMinutes?: number;
      maxExitsPerDay?: number;
      earlyDismissalMinutesBefore?: number;
    };
    notes?: {
      teacherVisible?: string;
      internal?: string;
      emergency?: string;
    };
  };
}

/**
 * Check health card from QR scan
 */
export async function checkHealthCard(
  rawPayload: string,
  context: HealthCardContext
): Promise<HealthCardResult> {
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
    
    // Get active health card
    const { data: healthCard, error: healthCardError } = await supabase
      .from('health_cards')
      .select('*')
      .eq('student_id', student.id)
      .eq('school_id', context.schoolId)
      .eq('is_active', true)
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (healthCardError || !healthCard) {
      // Check if there's an expired card
      const { data: expiredCard } = await supabase
        .from('health_cards')
        .select('id, expires_at')
        .eq('student_id', student.id)
        .eq('school_id', context.schoolId)
        .order('expires_at', { ascending: false })
        .limit(1)
        .single();
      
      if (expiredCard) {
        return {
          ok: false,
          result: 'health_card_expired',
          message: `Health card expired on ${new Date(expiredCard.expires_at!).toLocaleDateString()}`,
          messageAr: `انتهت صلاحية البطاقة الصحية في ${new Date(expiredCard.expires_at!).toLocaleDateString('ar-SA')}`,
          student: {
            id: student.id,
            name: student.name,
            nameAr: student.nameAr,
            className: student.className,
            photoUrl: student.photoUrl,
          },
        };
      }
      
      return {
        ok: false,
        result: 'no_health_card',
        message: 'No active health card found for this student',
        messageAr: 'لا توجد بطاقة صحية نشطة لهذا الطالب',
        student: {
          id: student.id,
          name: student.name,
          nameAr: student.nameAr,
          className: student.className,
          photoUrl: student.photoUrl,
        },
      };
    }
    
    // Build privileges summary
    const privileges = {
      allowBathroomAnyTime: healthCard.allow_bathroom_any_time || false,
      allowEarlyDismissal: healthCard.allow_early_dismissal || false,
      allowRecessEntry: healthCard.allow_recess_entry || false,
      allowAssemblyEntry: healthCard.allow_assembly_entry || false,
      allowEarlyBuildingEntry: healthCard.allow_early_building_entry || false,
      allowLeave5MinBeforeRecess: healthCard.allow_leave_5_min_before_recess || false,
      allowLeave5MinBeforeSchoolEnd: healthCard.allow_leave_5_min_before_school_end || false,
      allowTwoExtraBathroomExits: healthCard.allow_two_extra_bathroom_exits || false,
      allowMultipleExitsWithoutMisuseFlag: healthCard.allow_multiple_exits_without_misuse_flag || false,
      lastPeriodBathroomEnabled: healthCard.last_period_bathroom_enabled || false,
    };
    
    const timing = {
      extraTimeMinutes: healthCard.extra_time_minutes || 0,
      minExitDurationMinutes: healthCard.min_exit_duration_minutes || undefined,
      maxExitsPerDay: healthCard.max_exits_per_day || undefined,
      earlyDismissalMinutesBefore: healthCard.early_dismissal_minutes_before || undefined,
    };
    
    const notes = {
      teacherVisible: healthCard.teacher_visible_note || undefined,
      internal: healthCard.internal_note || undefined,
      emergency: healthCard.emergency_instruction || undefined,
    };
    
    // Build privilege summary message
    const activePrivileges: string[] = [];
    const activePrivilegesAr: string[] = [];
    
    if (privileges.allowBathroomAnyTime) {
      activePrivileges.push('Bathroom access anytime');
      activePrivilegesAr.push('الذهاب للحمام في أي وقت');
    }
    if (privileges.allowEarlyDismissal) {
      activePrivileges.push(`Early dismissal (${timing.earlyDismissalMinutesBefore || 0} min before)`);
      activePrivilegesAr.push(`الانصراف المبكر (${timing.earlyDismissalMinutesBefore || 0} دقيقة قبل)`);
    }
    if (timing.extraTimeMinutes > 0) {
      activePrivileges.push(`+${timing.extraTimeMinutes} min extra time`);
      activePrivilegesAr.push(`+${timing.extraTimeMinutes} دقيقة وقت إضافي`);
    }
    if (privileges.allowTwoExtraBathroomExits) {
      activePrivileges.push('2 extra bathroom exits');
      activePrivilegesAr.push('خروجان إضافيان للحمام');
    }
    
    const message = activePrivileges.length > 0
      ? `Health Card Active: ${healthCard.condition_type}. Privileges: ${activePrivileges.join(', ')}`
      : `Health Card Active: ${healthCard.condition_type}`;
    
    const messageAr = activePrivilegesAr.length > 0
      ? `بطاقة صحية نشطة: ${healthCard.condition_type}. الامتيازات: ${activePrivilegesAr.join('، ')}`
      : `بطاقة صحية نشطة: ${healthCard.condition_type}`;
    
    return {
      ok: true,
      result: 'health_card_found',
      message,
      messageAr,
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
      },
      healthCard: {
        id: healthCard.id,
        conditionType: healthCard.condition_type,
        isActive: healthCard.is_active || false,
        expiresAt: healthCard.expires_at || undefined,
        privileges,
        timing,
        notes,
      },
    };
  } catch (error) {

    console.error('Health card check error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء التحقق من البطاقة الصحية',
    };
  }
}
