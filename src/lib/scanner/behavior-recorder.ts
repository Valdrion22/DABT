/**
 * Behavior Recorder
 * Records behavior incidents (positive or negative) via QR scan or manual selection
 */

import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from './qr-resolver';

export interface BehaviorContext {
  teacherId: string;
  schoolId: string;
  incidentType: string; // e.g., 'disruption', 'excellence', 'helping_others'
  behaviorType: 'positive' | 'negative';
  severityLevel?: 'level_1' | 'level_2' | 'level_3';
  description: string;
  descriptionAr?: string;
  location?: string;
  periodNumber?: number;
  requiresAdminDecision?: boolean;
  witnesses?: string[];
  attachmentUrls?: string[];
}

export interface BehaviorResult {
  ok: boolean;
  result:
    | 'behavior_recorded'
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
  incident?: {
    id: string;
    type: 'positive' | 'negative';
    severityLevel?: string;
    description: string;
    requiresAdminDecision: boolean;
  };
}

/**
 * Record behavior incident from QR scan
 */
export async function recordBehaviorFromQr(
  rawPayload: string,
  context: BehaviorContext
): Promise<BehaviorResult> {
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
    
    // Determine severity level (default to level_1 for positive, level_2 for negative)
    const severityLevel = context.severityLevel || (context.behaviorType === 'positive' ? 'level_1' : 'level_2');
    
    // Determine if requires admin decision (level_3 always requires admin)
    const requiresAdminDecision = context.requiresAdminDecision ?? (severityLevel === 'level_3');
    
    // Create behavior incident
    const { data: incident, error: incidentError } = await supabase
      .from('behavior_incidents')
      .insert({
        school_id: context.schoolId,
        student_id: student.id,
        created_by: context.teacherId,
        incident_type: context.incidentType,
        type: context.behaviorType,
        severity_level: severityLevel,
        description: context.description,
        description_ar: context.descriptionAr || context.description,
        location: context.location,
        period_number: context.periodNumber,
        incident_time: new Date().toISOString(),
        requires_admin_decision: requiresAdminDecision,
        status: requiresAdminDecision ? 'pending' : 'resolved',
        resolution_status: requiresAdminDecision ? 'pending' : 'resolved',
        witnesses: context.witnesses || [],
        attachment_urls: context.attachmentUrls || [],
      })
      .select('id, type, severity_level, description, requires_admin_decision')
      .single();
    
    if (incidentError || !incident) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to record behavior incident',
        messageAr: 'فشل في تسجيل الحادثة السلوكية',
      };
    }
    
    // Create student event for timeline
    await supabase.from('student_events').insert({
      school_id: context.schoolId,
      student_id: student.id,
      event_type: 'behavior',
      event_subtype: context.behaviorType,
      title: context.behaviorType === 'positive' ? 'Positive Behavior' : 'Behavior Incident',
      title_ar: context.behaviorType === 'positive' ? 'سلوك إيجابي' : 'حادثة سلوكية',
      description: context.description,
      description_ar: context.descriptionAr || context.description,
      severity: severityLevel,
      status: requiresAdminDecision ? 'pending' : 'resolved',
      actor_id: context.teacherId,
      related_entity_type: 'behavior_incident',
      related_entity_id: incident.id,
      event_timestamp: new Date().toISOString(),
    });
    
    // If requires admin decision, create notification
    if (requiresAdminDecision) {
      await supabase.from('student_affairs_notifications').insert({
        school_id: context.schoolId,
        student_id: student.id,
        notification_type: 'behavior_incident',
        severity: severityLevel === 'level_3' ? 'high' : 'medium',
        title: `${context.behaviorType === 'positive' ? 'Positive' : 'Negative'} Behavior Incident - ${student.name}`,
        title_ar: `حادثة سلوكية ${context.behaviorType === 'positive' ? 'إيجابية' : 'سلبية'} - ${student.nameAr}`,
        message: context.description,
        message_ar: context.descriptionAr || context.description,
        related_entity_type: 'behavior_incident',
        related_entity_id: incident.id,
        is_read: false,
        is_resolved: false,
      });
    }
    
    return {
      ok: true,
      result: 'behavior_recorded',
      message: requiresAdminDecision
        ? 'Behavior incident recorded. Requires admin review.'
        : 'Behavior incident recorded successfully.',
      messageAr: requiresAdminDecision
        ? 'تم تسجيل الحادثة السلوكية. تتطلب مراجعة الإدارة.'
        : 'تم تسجيل الحادثة السلوكية بنجاح.',
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        className: student.className,
        photoUrl: student.photoUrl,
      },
      incident: {
        id: incident.id,
        type: incident.type as 'positive' | 'negative',
        severityLevel: incident.severity_level,
        description: incident.description,
        requiresAdminDecision: incident.requires_admin_decision || false,
      },
    };
  } catch (error) {

    console.error('Behavior recording error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء تسجيل الحادثة السلوكية',
    };
  }
}

/**
 * Record behavior incident manually (without QR scan)
 */
export async function recordBehaviorManual(
  studentId: number,
  context: BehaviorContext
): Promise<BehaviorResult> {
  try {
    const supabase = await createClient();
    
    // Get student details
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, uuid, full_name_en, full_name_ar, grade, section, photo_url, school_id, is_active, is_deleted')
      .eq('id', studentId)
      .eq('school_id', context.schoolId)
      .single();
    
    if (studentError || !student || student.is_deleted || !student.is_active) {
      return {
        ok: false,
        result: 'student_not_found',
        message: 'Student not found or inactive',
        messageAr: 'الطالب غير موجود أو غير نشط',
      };
    }
    
    // Use the same logic as QR-based recording
    const severityLevel = context.severityLevel || (context.behaviorType === 'positive' ? 'level_1' : 'level_2');
    const requiresAdminDecision = context.requiresAdminDecision ?? (severityLevel === 'level_3');
    
    const { data: incident, error: incidentError } = await supabase
      .from('behavior_incidents')
      .insert({
        school_id: context.schoolId,
        student_id: student.id,
        created_by: context.teacherId,
        incident_type: context.incidentType,
        type: context.behaviorType,
        severity_level: severityLevel,
        description: context.description,
        description_ar: context.descriptionAr || context.description,
        location: context.location,
        period_number: context.periodNumber,
        incident_time: new Date().toISOString(),
        requires_admin_decision: requiresAdminDecision,
        status: requiresAdminDecision ? 'pending' : 'resolved',
        resolution_status: requiresAdminDecision ? 'pending' : 'resolved',
        witnesses: context.witnesses || [],
        attachment_urls: context.attachmentUrls || [],
      })
      .select('id, type, severity_level, description, requires_admin_decision')
      .single();
    
    if (incidentError || !incident) {
      return {
        ok: false,
        result: 'error',
        message: 'Failed to record behavior incident',
        messageAr: 'فشل في تسجيل الحادثة السلوكية',
      };
    }
    
    // Create student event
    await supabase.from('student_events').insert({
      school_id: context.schoolId,
      student_id: student.id,
      event_type: 'behavior',
      event_subtype: context.behaviorType,
      title: context.behaviorType === 'positive' ? 'Positive Behavior' : 'Behavior Incident',
      title_ar: context.behaviorType === 'positive' ? 'سلوك إيجابي' : 'حادثة سلوكية',
      description: context.description,
      description_ar: context.descriptionAr || context.description,
      severity: severityLevel,
      status: requiresAdminDecision ? 'pending' : 'resolved',
      actor_id: context.teacherId,
      related_entity_type: 'behavior_incident',
      related_entity_id: incident.id,
      event_timestamp: new Date().toISOString(),
    });
    
    // Notification if needed
    if (requiresAdminDecision) {
      await supabase.from('student_affairs_notifications').insert({
        school_id: context.schoolId,
        student_id: student.id,
        notification_type: 'behavior_incident',
        severity: severityLevel === 'level_3' ? 'high' : 'medium',
        title: `${context.behaviorType === 'positive' ? 'Positive' : 'Negative'} Behavior Incident - ${student.full_name_en}`,
        title_ar: `حادثة سلوكية ${context.behaviorType === 'positive' ? 'إيجابية' : 'سلبية'} - ${student.full_name_ar}`,
        message: context.description,
        message_ar: context.descriptionAr || context.description,
        related_entity_type: 'behavior_incident',
        related_entity_id: incident.id,
        is_read: false,
        is_resolved: false,
      });
    }
    
    return {
      ok: true,
      result: 'behavior_recorded',
      message: requiresAdminDecision
        ? 'Behavior incident recorded. Requires admin review.'
        : 'Behavior incident recorded successfully.',
      messageAr: requiresAdminDecision
        ? 'تم تسجيل الحادثة السلوكية. تتطلب مراجعة الإدارة.'
        : 'تم تسجيل الحادثة السلوكية بنجاح.',
      student: {
        id: student.id,
        name: student.full_name_en,
        nameAr: student.full_name_ar,
        className: `${student.grade} / ${student.section}`,
        photoUrl: student.photo_url || undefined,
      },
      incident: {
        id: incident.id,
        type: incident.type as 'positive' | 'negative',
        severityLevel: incident.severity_level,
        description: incident.description,
        requiresAdminDecision: incident.requires_admin_decision || false,
      },
    };
  } catch (error) {

    console.error('Manual behavior recording error:', error);
    return {
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      messageAr: 'حدث خطأ أثناء تسجيل الحادثة السلوكية',
    };
  }
}
