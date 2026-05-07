/**
 * Health Card Permission Engine
 * 
 * Core engine that applies health card permissions to:
 * - Exit duration calculation
 * - Attendance correction
 * - Queue management
 * - Gate entry
 * - Teacher restrictions
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type {
  HealthPermissionCard,
  HealthCardPermissionConfig,
  StudentHealthPermissions,
  TeacherVisiblePermission,
  ExitDurationWithPermissions,
  AttendanceCorrectionResult,
  BathroomPermission,
  EarlyDismissalPermission,
  EarlyEntryPermission,
  QueuePermission,
  DailyExitLimitPermission,
  AttendanceCorrectionPermission,
} from './permission-types';

// ============================================
// Get Student Permissions
// ============================================

/**
 * Get all active health permissions for a student
 */
export async function getStudentHealthPermissions(
  studentId: number,
  schoolId: string
): Promise<StudentHealthPermissions | null> {
  const supabase = await createClient();
  
  const { data: cards, error } = await supabase
    .from('health_permission_cards')
    .select('*')
    .eq('student_id', studentId)
    .eq('school_id', schoolId)
    .eq('status', 'active')
    .gte('valid_until', new Date().toISOString())
    .order('created_at', { ascending: false });
  
  if (error || !cards || cards.length === 0) {
    return null;
  }
  
  // Aggregate permissions from all active cards
  const allPermissions = cards.flatMap(card => card.permissions || []);
  
  const hasPermission = (key: string) => 
    allPermissions.some(p => p.permission_key === key && p.is_active);
  
  // Get bathroom permission config
  const bathroomPerm = allPermissions.find(p => p.permission_key === 'bathroom_permission');
  const bathroomConfig = bathroomPerm?.config as BathroomPermission | undefined;
  
  return {
    student_id: studentId,
    active_cards: cards as HealthPermissionCard[],
    has_early_dismissal: hasPermission('early_dismissal'),
    has_early_entry: hasPermission('early_entry'),
    has_queue_permission: hasPermission('queue_sitting') || hasPermission('queue_second_row'),
    has_bathroom_permission: hasPermission('bathroom_permission'),
    has_attendance_correction: hasPermission('attendance_correction'),
    minimum_exit_duration: bathroomConfig?.minimum_exit_minutes,
    allowed_destinations: bathroomConfig?.allowed_destinations || [],
    requires_scan_return: bathroomConfig?.requires_scan_return ?? true,
    max_daily_exits: allPermissions
      .find(p => p.permission_key === 'daily_exit_limit')
      ?.config as DailyExitLimitPermission | undefined
      ? (allPermissions.find(p => p.permission_key === 'daily_exit_limit')?.config as DailyExitLimitPermission).max_daily_exits
      : undefined,
  };
}

/**
 * Get teacher-visible permissions (no sensitive data)
 */
export async function getTeacherVisibleHealthPermissions(
  studentId: number,
  teacherId: string
): Promise<TeacherVisiblePermission | null> {
  const supabase = await createClient();
  
  // Get teacher's school_id
  const { data: teacher } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', teacherId)
    .eq('active_role', 'teacher')
    .eq('is_active', true)
    .single();
  
  if (!teacher) return null;
  
  const permissions = await getStudentHealthPermissions(studentId, teacher.school_id);
  
  if (!permissions) return null;
  
  // Build practical note
  const notes: string[] = [];
  
  if (permissions.minimum_exit_duration) {
    notes.push(`Minimum exit: ${permissions.minimum_exit_duration} min`);
  }
  
  if (permissions.has_early_dismissal) {
    notes.push('Early dismissal allowed');
  }
  
  if (permissions.has_queue_permission) {
    notes.push('Queue permission active');
  }
  
  if (!permissions.requires_scan_return) {
    notes.push('No QR scan required');
  }
  
  return {
    student_id: studentId,
    has_permission: true,
    permission_type: 'health_card',
    practical_note: notes.join(' • '),
    minimum_duration: permissions.minimum_exit_duration,
    allowed_destinations: permissions.allowed_destinations,
    requires_scan_return: permissions.requires_scan_return,
  };
}

// ============================================
// Exit Duration Calculation
// ============================================

/**
 * Calculate exit duration with health card permissions applied
 */
export async function calculateExitAllowedDurationWithHealthCard(
  input: {
    studentId: number;
    schoolId: string;
    destinationId: string;
    requestedDuration?: number;
    currentPeriodNumber?: number;
  }
): Promise<ExitDurationWithPermissions> {
  const { studentId, schoolId, destinationId, requestedDuration, currentPeriodNumber } = input;
  
  const permissions = await getStudentHealthPermissions(studentId, schoolId);
  
  // Default values
  let allowedMinutes = requestedDuration || 5;
  let minimumMinutes = 5;
  let maximumMinutes: number | undefined;
  let teacherCanReduce = true;
  let teacherCanExtend = true;
  let warningDelayMinutes = 5;
  let requiresScanReturn = true;
  let healthCardApplied = false;
  const warnings: string[] = [];
  
  if (!permissions) {
    return {
      allowed_minutes: allowedMinutes,
      minimum_minutes: minimumMinutes,
      maximum_minutes: maximumMinutes,
      teacher_can_reduce: teacherCanReduce,
      teacher_can_extend: teacherCanExtend,
      warning_delay_minutes: warningDelayMinutes,
      requires_scan_return: requiresScanReturn,
      health_card_applied: false,
      reason: 'No health card',
      warnings: [],
    };
  }
  
  healthCardApplied = true;
  
  // Apply bathroom permission
  const bathroomPerm = permissions.active_cards
    .flatMap(c => c.permissions)
    .find(p => p.permission_key === 'bathroom_permission' && p.is_active);
  
  if (bathroomPerm) {
    const config = bathroomPerm.config as BathroomPermission;
    
    // Check if destination is allowed
    const destinationLower = destinationId.toLowerCase();
    const isAllowedDestination = config.allowed_destinations.some(d => 
      destinationLower.includes(d.toLowerCase())
    );
    
    if (isAllowedDestination) {
      // Apply minimum duration
      if (config.minimum_exit_minutes > minimumMinutes) {
        minimumMinutes = config.minimum_exit_minutes;
        allowedMinutes = Math.max(allowedMinutes, minimumMinutes);
        teacherCanReduce = config.teacher_can_reduce_below_minimum;
        
        warnings.push(
          `Health card requires minimum ${minimumMinutes} minutes (cannot be reduced)`
        );
      }
      
      // Apply default duration
      if (config.default_exit_minutes > allowedMinutes) {
        allowedMinutes = config.default_exit_minutes;
      }
      
      // Apply maximum duration
      if (config.maximum_exit_minutes) {
        maximumMinutes = config.maximum_exit_minutes;
        if (allowedMinutes > maximumMinutes) {
          allowedMinutes = maximumMinutes;
          warnings.push(`Duration capped at ${maximumMinutes} minutes`);
        }
      }
      
      // Apply teacher restrictions
      teacherCanExtend = config.teacher_can_extend;
      
      // Apply warning delay
      warningDelayMinutes = config.warning_delay_minutes;
      
      // Apply scan requirement
      requiresScanReturn = config.requires_scan_return;
      
      if (!requiresScanReturn) {
        warnings.push('QR scan return not required');
      }
    }
  }
  
  // Check daily exit limit
  const exitLimitPerm = permissions.active_cards
    .flatMap(c => c.permissions)
    .find(p => p.permission_key === 'daily_exit_limit' && p.is_active);
  
  if (exitLimitPerm) {
    const config = exitLimitPerm.config as DailyExitLimitPermission;
    
    if (config.max_daily_exits || config.max_daily_bathroom_exits) {
      // Get today's exit count
      const supabase = await createClient();
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      
      const { count } = await supabase
        .from('exit_requests')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .gte('requested_at', startOfDay.toISOString())
        .neq('status', 'cancelled');
      
      const todayCount = count || 0;
      
      if (config.max_daily_exits && todayCount >= config.max_daily_exits) {
        if (!config.does_not_block_if_health_required) {
          throw new Error(
            `Student has reached daily exit limit (${config.max_daily_exits})`
          );
        } else {
          warnings.push(
            `Daily exit limit reached (${todayCount}/${config.max_daily_exits}) - health override active`
          );
        }
      } else if (config.max_daily_exits && todayCount >= config.max_daily_exits - 1) {
        warnings.push(
          `Last allowed exit today (${todayCount + 1}/${config.max_daily_exits})`
        );
      }
    }
  }
  
  // Check last period bathroom restriction
  if (currentPeriodNumber && destinationId.toLowerCase().includes('bathroom')) {
    const supabase = await createClient();
    
    // Get last period number
    const { data: lastPeriod } = await supabase
      .from('day_templates') /* TODO: Review if periods table is needed */
      .select('period_number')
      .eq('school_id', schoolId)
      .eq('period_type', 'class')
      .eq('is_active', true)
      .order('period_number', { ascending: false })
      .limit(1)
      .single();
    
    if (lastPeriod && currentPeriodNumber === lastPeriod.period_number) {
      // Check if student has last period bathroom permission
      const hasLastPeriodPerm = permissions.active_cards
        .flatMap(c => c.permissions)
        .some(p => p.permission_key === 'bathroom_permission' && p.is_active);
      
      if (!hasLastPeriodPerm) {
        throw new Error(
          'Student cannot access bathroom during last period (no health card privilege)'
        );
      } else {
        warnings.push('Last period bathroom access granted via health card');
      }
    }
  }
  
  return {
    allowed_minutes: allowedMinutes,
    minimum_minutes: minimumMinutes,
    maximum_minutes: maximumMinutes,
    teacher_can_reduce: teacherCanReduce,
    teacher_can_extend: teacherCanExtend,
    warning_delay_minutes: warningDelayMinutes,
    requires_scan_return: requiresScanReturn,
    health_card_applied: healthCardApplied,
    reason: 'Health card applied',
    warnings,
  };
}

// ============================================
// Attendance Correction
// ============================================

/**
 * Check if attendance should be corrected based on health card permissions
 */
export async function checkAttendanceCorrectionWithHealthCard(
  input: {
    studentId: number;
    schoolId: string;
    date: string;
    periodId?: string;
    currentStatus: 'late' | 'absent';
    arrivalTime?: Date;
    queuePresent?: boolean;
  }
): Promise<AttendanceCorrectionResult> {
  const { studentId, schoolId, currentStatus, arrivalTime, queuePresent } = input;
  
  const permissions = await getStudentHealthPermissions(studentId, schoolId);
  
  if (!permissions) {
    return {
      should_correct: false,
      original_status: currentStatus,
      corrected_status: 'present',
      correction_action: 'needs_review',
      reason: 'No health card',
    };
  }
  
  // Check queue permission + queue presence
  const queuePerm = permissions.active_cards
    .flatMap(c => c.permissions)
    .find(p => 
      (p.permission_key === 'queue_sitting' || p.permission_key === 'queue_second_row') 
      && p.is_active
    );
  
  if (queuePerm && queuePresent) {
    const config = queuePerm.config as QueuePermission;
    
    if (config.cancels_first_period_late_if_queue_present && currentStatus === 'late') {
      return {
        should_correct: true,
        original_status: 'late',
        corrected_status: 'present',
        correction_action: 'auto_applied',
        reason: 'Student was present in queue - late status cancelled per health card policy',
        permission_key: queuePerm.permission_key,
      };
    }
  }
  
  // Check early entry permission
  const earlyEntryPerm = permissions.active_cards
    .flatMap(c => c.permissions)
    .find(p => p.permission_key === 'early_entry' && p.is_active);
  
  if (earlyEntryPerm && arrivalTime) {
    const config = earlyEntryPerm.config as EarlyEntryPermission;
    
    // Get gate open time
    const supabase = await createClient();
    const { data: schedule } = await supabase
      .from('day_templates') /* TODO: Review if periods table is needed */
      .select('start_time')
      .eq('school_id', schoolId)
      .eq('period_number', 1)
      .eq('is_active', true)
      .single();
    
    if (schedule) {
      const gateOpenTime = new Date(arrivalTime);
      const [hours, minutes] = schedule.start_time.split(':');
      gateOpenTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      // Subtract early entry minutes
      gateOpenTime.setMinutes(gateOpenTime.getMinutes() - config.minutes_before_gate_open);
      
      if (arrivalTime < gateOpenTime && currentStatus === 'late') {
        return {
          should_correct: true,
          original_status: 'late',
          corrected_status: 'present',
          correction_action: 'auto_applied',
          reason: `Student arrived before gates opened (early entry privilege: ${config.minutes_before_gate_open} min)`,
          permission_key: 'early_entry',
        };
      }
    }
  }
  
  // Check attendance correction permission
  const correctionPerm = permissions.active_cards
    .flatMap(c => c.permissions)
    .find(p => p.permission_key === 'attendance_correction' && p.is_active);
  
  if (correctionPerm) {
    const config = correctionPerm.config as AttendanceCorrectionPermission;
    
    if (config.auto_remove_late && currentStatus === 'late') {
      return {
        should_correct: true,
        original_status: 'late',
        corrected_status: 'present',
        correction_action: 'auto_applied',
        reason: config.correction_reason || 'Health card auto-correction',
        permission_key: 'attendance_correction',
      };
    }
    
    if (config.auto_convert_absence_to_present && currentStatus === 'absent') {
      return {
        should_correct: true,
        original_status: 'absent',
        corrected_status: 'present',
        correction_action: 'auto_applied',
        reason: config.correction_reason || 'Health card auto-correction',
        permission_key: 'attendance_correction',
      };
    }
    
    if (config.flag_for_absence_officer_review) {
      return {
        should_correct: true,
        original_status: currentStatus,
        corrected_status: 'present',
        correction_action: 'needs_review',
        reason: config.correction_reason || 'Health card - needs absence officer review',
        permission_key: 'attendance_correction',
      };
    }
  }
  
  return {
    should_correct: false,
    original_status: currentStatus,
    corrected_status: 'present',
    correction_action: 'needs_review',
    reason: 'No applicable correction rule',
  };
}

// ============================================
// Create Health Card
// ============================================

/**
 * Create a new health permission card
 */
export async function createHealthPermissionCard(
  input: {
    student_id: number;
    school_id: string;
    card_type: 'temporary' | 'yearly' | 'permanent';
    template_key?: string;
    title: string;
    valid_from: string;
    valid_until?: string;
    visibility_level: 'internal' | 'teacher_visible' | 'public';
    internal_notes?: string;
    teacher_visible_note?: string;
    permissions: HealthCardPermissionConfig[];
    issued_by: string;
  }
) {
  const supabase = await createClient();
  
  // Deactivate old cards of same type
  await supabase
    .from('health_permission_cards')
    .update({ status: 'expired' })
    .eq('student_id', input.student_id)
    .eq('school_id', input.school_id)
    .eq('card_type', input.card_type)
    .eq('status', 'active');
  
  // Create new card
  const { data, error } = await supabase
    .from('health_permission_cards')
    .insert({
      student_id: input.student_id,
      school_id: input.school_id,
      card_type: input.card_type,
      template_key: input.template_key,
      title: input.title,
      status: 'active',
      valid_from: input.valid_from,
      valid_until: input.valid_until,
      issued_by: input.issued_by,
      issued_at: new Date().toISOString(),
      visibility_level: input.visibility_level,
      internal_notes: input.internal_notes,
      teacher_visible_note: input.teacher_visible_note,
      permissions: input.permissions,
    })
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to create health card: ${error.message}`);
  }
  
  // Create audit log
  await supabase
    .from('health_card_audit_logs')
    .insert({
      school_id: input.school_id,
      card_id: data.id,
      student_id: input.student_id,
      action: 'created',
      new_value: data,
      changed_by: input.issued_by,
      reason: 'Health card created',
    });
  
  return data;
}

// ============================================
// Update Health Card
// ============================================

/**
 * Update health permission card
 */
export async function updateHealthPermissionCard(
  input: {
    id: string;
    title?: string;
    status?: 'active' | 'expired' | 'revoked';
    valid_until?: string;
    visibility_level?: 'internal' | 'teacher_visible' | 'public';
    internal_notes?: string;
    teacher_visible_note?: string;
    permissions?: HealthCardPermissionConfig[];
    updated_by: string;
    reason?: string;
  }
) {
  const supabase = await createClient();
  
  // Get old value
  const { data: oldCard } = await supabase
    .from('health_permission_cards')
    .select('*')
    .eq('id', input.id)
    .single();
  
  // Update card
  const updateData: any = {
    updated_at: new Date().toISOString(),
  };
  
  if (input.title) updateData.title = input.title;
  if (input.status) updateData.status = input.status;
  if (input.valid_until) updateData.valid_until = input.valid_until;
  if (input.visibility_level) updateData.visibility_level = input.visibility_level;
  if (input.internal_notes !== undefined) updateData.internal_notes = input.internal_notes;
  if (input.teacher_visible_note !== undefined) updateData.teacher_visible_note = input.teacher_visible_note;
  if (input.permissions) updateData.permissions = input.permissions;
  
  const { data, error } = await supabase
    .from('health_permission_cards')
    .update(updateData)
    .eq('id', input.id)
    .select()
    .single();
  
  if (error) {
    throw new Error(`Failed to update health card: ${error.message}`);
  }
  
  // Create audit log
  if (oldCard) {
    await supabase
      .from('health_card_audit_logs')
      .insert({
        school_id: data.school_id,
        card_id: data.id,
        student_id: data.student_id,
        action: 'updated',
        old_value: oldCard,
        new_value: data,
        changed_by: input.updated_by,
        reason: input.reason || 'Health card updated',
      });
  }
  
  return data;
}

// ============================================
// Revoke Health Card
// ============================================

/**
 * Revoke health permission card
 */
export async function revokeHealthPermissionCard(
  input: {
    id: string;
    revoked_by: string;
    reason: string;
  }
) {
  return updateHealthPermissionCard({
    id: input.id,
    status: 'revoked',
    updated_by: input.revoked_by,
    reason: input.reason,
  });
}
