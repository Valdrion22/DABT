/**
 * Health Card Permission System - Comprehensive Types
 * 
 * Permission-based health card system that automatically affects:
 * - Attendance (late/absence correction)
 * - Exits (duration, destinations, limits)
 * - Queue (position, sitting, late cancellation)
 * - Gates (early entry)
 * - Dismissal (early leave)
 */

// ============================================
// Card Types
// ============================================

export type HealthCardType = 'temporary' | 'yearly' | 'permanent';

export type HealthCardStatus = 'active' | 'expired' | 'revoked' | 'pending';

export type VisibilityLevel = 'internal' | 'teacher_visible' | 'public';

// ============================================
// Permission Keys
// ============================================

export type PermissionKey =
  | 'early_dismissal'
  | 'early_entry'
  | 'queue_sitting'
  | 'queue_second_row'
  | 'queue_late_cancellation'
  | 'bathroom_permission'
  | 'increased_exit_duration'
  | 'daily_exit_limit'
  | 'attendance_correction'
  | 'warning_timer_adjustment';

// ============================================
// Permission Configurations
// ============================================

export interface EarlyDismissalPermission {
  enabled: boolean;
  minutes_before: number;
  applies_to_last_period: boolean;
  requires_teacher_confirmation: boolean;
  allowed_days?: number[]; // 0=Sunday, 6=Saturday
}

export interface EarlyEntryPermission {
  enabled: boolean;
  minutes_before_gate_open: number;
  entry_point?: string;
  requires_staff_confirmation: boolean;
}

export interface QueuePermission {
  sit_in_queue: boolean;
  second_row_queue: boolean;
  exempt_from_queue_lateness: boolean;
  queue_position: 'normal' | 'second_row' | 'seated' | 'exempt';
  cancels_first_period_late_if_queue_present: boolean;
}

export interface BathroomPermission {
  allowed_destinations: string[];
  minimum_exit_minutes: number;
  default_exit_minutes: number;
  maximum_exit_minutes?: number;
  teacher_can_extend: boolean;
  teacher_can_reduce_below_minimum: boolean;
  warning_delay_minutes: number;
  requires_scan_return: boolean;
}

export interface DailyExitLimitPermission {
  max_daily_exits?: number;
  max_daily_bathroom_exits?: number;
  mandatory_exit_limit?: number;
  warning_when_limit_exceeded: boolean;
  does_not_block_if_health_required: boolean;
}

export interface AttendanceCorrectionPermission {
  auto_remove_late: boolean;
  auto_convert_absence_to_present: boolean;
  flag_for_absence_officer_review: boolean;
  correction_reason: string;
}

export interface WarningTimerPermission {
  warning_delay_minutes: number;
  applies_to_destinations: string[];
}

// ============================================
// Health Card Permission Config
// ============================================

export interface HealthCardPermissionConfig {
  permission_key: PermissionKey;
  config: 
    | EarlyDismissalPermission
    | EarlyEntryPermission
    | QueuePermission
    | BathroomPermission
    | DailyExitLimitPermission
    | AttendanceCorrectionPermission
    | WarningTimerPermission;
  is_active: boolean;
}

// ============================================
// Health Card
// ============================================

export interface HealthPermissionCard {
  id: string;
  school_id: string;
  student_id: number;
  
  // Card metadata
  card_type: HealthCardType;
  template_key?: string;
  title: string;
  status: HealthCardStatus;
  
  // Validity
  valid_from: string;
  valid_until?: string;
  
  // Issuance
  issued_by: string;
  issued_at: string;
  reviewed_by?: string;
  reviewed_at?: string;
  
  // Visibility
  visibility_level: VisibilityLevel;
  internal_notes?: string;
  teacher_visible_note?: string;
  
  // Permissions (JSON)
  permissions: HealthCardPermissionConfig[];
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// ============================================
// Templates
// ============================================

export interface HealthCardTemplate {
  key: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  card_type: HealthCardType;
  default_permissions: HealthCardPermissionConfig[];
  icon: string;
  color: string;
}

// ============================================
// Audit Log
// ============================================

export interface HealthCardAuditLog {
  id: string;
  school_id: string;
  card_id: string;
  student_id: number;
  action: 'created' | 'updated' | 'revoked' | 'expired' | 'permission_added' | 'permission_removed';
  old_value?: any;
  new_value?: any;
  changed_by: string;
  reason?: string;
  created_at: string;
}

// ============================================
// Attendance Correction Flag
// ============================================

export interface AttendanceCorrectionFlag {
  id: string;
  school_id: string;
  student_id: number;
  date: string;
  period_id?: string;
  
  // Source
  source: 'health_card' | 'queue_presence' | 'early_entry' | 'early_dismissal';
  
  // Status
  original_status: 'late' | 'absent';
  suggested_status: 'present' | 'excused';
  
  // Correction action
  correction_action: 'auto_applied' | 'needs_review' | 'rejected';
  reason: string;
  
  // Review
  reviewed_by?: string;
  reviewed_at?: string;
  
  created_at: string;
}

// ============================================
// API Request/Response Types
// ============================================

export interface CreateHealthCardRequest {
  student_id: number;
  school_id: string;
  card_type: HealthCardType;
  template_key?: string;
  title: string;
  valid_from: string;
  valid_until?: string;
  visibility_level: VisibilityLevel;
  internal_notes?: string;
  teacher_visible_note?: string;
  permissions: HealthCardPermissionConfig[];
}

export interface UpdateHealthCardRequest {
  id: string;
  title?: string;
  status?: HealthCardStatus;
  valid_until?: string;
  visibility_level?: VisibilityLevel;
  internal_notes?: string;
  teacher_visible_note?: string;
  permissions?: HealthCardPermissionConfig[];
}

export interface RevokeHealthCardRequest {
  id: string;
  reason: string;
}

// ============================================
// Query Result Types
// ============================================

export interface StudentHealthPermissions {
  student_id: number;
  active_cards: HealthPermissionCard[];
  
  // Aggregated permissions
  has_early_dismissal: boolean;
  has_early_entry: boolean;
  has_queue_permission: boolean;
  has_bathroom_permission: boolean;
  has_attendance_correction: boolean;
  
  // Practical info for teachers
  minimum_exit_duration?: number;
  allowed_destinations: string[];
  requires_scan_return: boolean;
  max_daily_exits?: number;
}

export interface TeacherVisiblePermission {
  student_id: number;
  has_permission: boolean;
  permission_type: string;
  practical_note: string;
  minimum_duration?: number;
  allowed_destinations?: string[];
  requires_scan_return?: boolean;
}

// ============================================
// Exit Duration Calculation
// ============================================

export interface ExitDurationWithPermissions {
  allowed_minutes: number;
  minimum_minutes: number;
  maximum_minutes?: number;
  teacher_can_reduce: boolean;
  teacher_can_extend: boolean;
  warning_delay_minutes: number;
  requires_scan_return: boolean;
  health_card_applied: boolean;
  reason: string;
  warnings: string[];
}

// ============================================
// Attendance Correction
// ============================================

export interface AttendanceCorrectionResult {
  should_correct: boolean;
  original_status: 'late' | 'absent';
  corrected_status: 'present' | 'excused';
  correction_action: 'auto_applied' | 'needs_review';
  reason: string;
  health_card_id?: string;
  permission_key?: PermissionKey;
}
