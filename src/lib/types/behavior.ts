/**
 * Behavior Management Type Definitions
 * 
 * Defines all types for the behavior incident tracking system including
 * violations, severity levels, patterns, and admin decisions.
 */

// ─── VIOLATION TYPES ─────────────────────────────────────────────────────────

export type ViolationType =
  // Classroom violations
  | 'talking_during_explanation'
  | 'disturbing_classmates'
  | 'not_paying_attention'
  | 'not_bringing_materials'
  | 'responding_inappropriately'
  | 'cheating'
  | 'leaving_without_permission'
  // Assembly violations
  | 'talking_during_anthem'
  | 'not_standing_properly'
  | 'disturbing_lineup'
  | 'late_to_assembly'
  | 'improper_uniform'
  // General violations
  | 'fighting'
  | 'bullying'
  | 'disrespect_teacher'
  | 'disrespect_staff'
  | 'vandalism'
  | 'theft'
  | 'smoking'
  | 'custom';

export type ViolationCategory = 'classroom' | 'assembly' | 'general';

export interface ViolationOption {
  type: ViolationType;
  label_ar: string;
  label_en: string;
  emoji?: string;
  frequency?: 'common' | 'rare';
  category: ViolationCategory;
  severity_suggestion: 1 | 2 | 3;
}

// ─── SEVERITY LEVELS ─────────────────────────────────────────────────────────

export type SeverityLevel = 1 | 2 | 3;

export interface SeverityLevelInfo {
  level: SeverityLevel;
  label_ar: string;
  label_en: string;
  description_ar: string;
  description_en: string;
  color: string;
  icon: string;
}

// ─── ADMIN DECISIONS ─────────────────────────────────────────────────────────

export type AdminDecision =
  | 'verbal_warning'
  | 'written_warning'
  | 'parent_call'
  | 'detention'
  | 'suspension'
  | 'custom';

export interface AdminDecisionOption {
  type: AdminDecision;
  label_ar: string;
  label_en: string;
  requires_signature: boolean;
  requires_parent_notification: boolean;
}

// ─── BEHAVIOR INCIDENT ───────────────────────────────────────────────────────

export interface BehaviorIncident {
  id: string;
  school_id: string;
  student_id: number;
  student_name_ar: string;
  student_name_en?: string;
  teacher_id: number;
  teacher_name_ar: string;
  teacher_name_en?: string;
  
  // Violation details
  violation_type: ViolationType;
  violation_category: ViolationCategory;
  custom_violation?: string;
  details?: string;
  
  // Context (auto-filled)
  period_number?: number;
  subject?: string;
  class_id?: number;
  class_name?: string;
  room?: string;
  timestamp: number; // Unix epoch milliseconds
  
  // Severity
  severity_level: SeverityLevel;
  
  // Level 3 specific (escalation)
  timer_duration_seconds?: number;
  timer_started_at?: number;
  student_arrived_at?: number;
  transit_time_seconds?: number;
  timer_expired: boolean;
  arrival_status?: 'on_time' | 'late' | 'missing';
  
  // Admin decision
  admin_id?: number;
  admin_name_ar?: string;
  admin_name_en?: string;
  decision?: AdminDecision;
  decision_timestamp?: number;
  decision_notes?: string;
  
  // Notifications
  parent_notified: boolean;
  parent_notification_sent_at?: number;
  parent_notification_method?: 'whatsapp' | 'sms' | 'call';
  
  // Audit trail
  created_at: number;
  updated_at: number;
  deleted_at?: number; // Soft delete (append-only)
}

// ─── BEHAVIOR PATTERN ────────────────────────────────────────────────────────

export type PatternType = 
  | 'repeated_violation'
  | 'escalating_severity'
  | 'time_based'
  | 'subject_specific';

export interface BehaviorPattern {
  id: string;
  student_id: number;
  school_id: string;
  
  pattern_type: PatternType;
  description_ar: string;
  description_en: string;
  severity: 'low' | 'medium' | 'high';
  
  // Evidence
  incident_ids: string[];
  incident_count: number;
  date_range_start: number;
  date_range_end: number;
  
  // Metadata
  teachers_involved: number[];
  teacher_names_ar: string[];
  subjects_involved?: string[];
  periods_involved?: number[];
  
  // Status
  admin_notified: boolean;
  admin_notified_at?: number;
  resolved: boolean;
  resolved_at?: number;
  resolution_notes?: string;
  
  // Timestamps
  created_at: number;
  updated_at: number;
}

// ─── TIMER STATUS ────────────────────────────────────────────────────────────

export type TimerStatus = 'running' | 'arrived' | 'expired';

export interface TimerState {
  incident_id: string;
  student_id: number;
  student_name_ar: string;
  status: TimerStatus;
  duration_seconds: number;
  started_at: number;
  arrived_at?: number;
  expired_at?: number;
  remaining_seconds?: number;
  transit_time_seconds?: number;
}

// ─── FORM STATE ──────────────────────────────────────────────────────────────

export interface BehaviorFormData {
  student_id?: number;
  violation_type?: ViolationType;
  custom_violation?: string;
  details?: string;
  severity_level?: SeverityLevel;
}

export interface BehaviorFormContext {
  // Auto-filled from current session
  period_number?: number;
  subject?: string;
  class_id?: number;
  class_name?: string;
  room?: string;
  timestamp: number;
}

// ─── STUDENT BEHAVIOR SUMMARY ────────────────────────────────────────────────

export interface StudentBehaviorSummary {
  student_id: number;
  student_name_ar: string;
  student_name_en?: string;
  class_name?: string;
  
  // Statistics
  total_incidents: number;
  incidents_this_month: number;
  incidents_this_week: number;
  last_incident_date?: number;
  
  // Severity breakdown
  level_1_count: number;
  level_2_count: number;
  level_3_count: number;
  
  // Recent incidents (last 5)
  recent_incidents: BehaviorIncident[];
  
  // Detected patterns
  active_patterns: BehaviorPattern[];
  
  // Flags
  has_active_timer: boolean;
  requires_attention: boolean;
}

// ─── API RESPONSES ───────────────────────────────────────────────────────────

export interface CreateIncidentResponse {
  success: boolean;
  incident: BehaviorIncident;
  timer_started: boolean;
  timer_duration_seconds?: number;
  patterns_detected?: BehaviorPattern[];
}

export interface StudentHistoryResponse {
  student: StudentBehaviorSummary;
  incidents: BehaviorIncident[];
  patterns: BehaviorPattern[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

export interface AdminDecisionRequest {
  incident_id: string;
  decision: AdminDecision;
  decision_notes?: string;
  notify_parent: boolean;
  notification_method?: 'whatsapp' | 'sms' | 'call';
}

export interface AdminDecisionResponse {
  success: boolean;
  incident: BehaviorIncident;
  parent_notified: boolean;
}

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

export const VIOLATION_OPTIONS: ViolationOption[] = [
  // Classroom violations
  {
    type: 'talking_during_explanation',
    label_ar: 'التحدث أثناء الشرح',
    label_en: 'Talking during explanation',
    category: 'classroom',
    severity_suggestion: 1,
  },
  {
    type: 'disturbing_classmates',
    label_ar: 'إزعاج الزملاء',
    label_en: 'Disturbing classmates',
    category: 'classroom',
    severity_suggestion: 2,
  },
  {
    type: 'not_paying_attention',
    label_ar: 'عدم الانتباه / استخدام الهاتف',
    label_en: 'Not paying attention / on phone',
    category: 'classroom',
    severity_suggestion: 1,
  },
  {
    type: 'not_bringing_materials',
    label_ar: 'عدم إحضار المواد الدراسية',
    label_en: 'Not bringing materials',
    category: 'classroom',
    severity_suggestion: 1,
  },
  {
    type: 'responding_inappropriately',
    label_ar: 'الرد بشكل غير لائق',
    label_en: 'Responding inappropriately',
    category: 'classroom',
    severity_suggestion: 2,
  },
  {
    type: 'cheating',
    label_ar: 'الغش',
    label_en: 'Cheating',
    category: 'classroom',
    severity_suggestion: 3,
  },
  {
    type: 'leaving_without_permission',
    label_ar: 'المغادرة بدون إذن',
    label_en: 'Leaving without permission',
    category: 'classroom',
    severity_suggestion: 2,
  },
  // Assembly violations
  {
    type: 'talking_during_anthem',
    label_ar: 'التحدث أثناء النشيد الوطني',
    label_en: 'Talking during national anthem',
    category: 'assembly',
    severity_suggestion: 3,
  },
  {
    type: 'not_standing_properly',
    label_ar: 'عدم الوقوف بشكل صحيح',
    label_en: 'Not standing properly',
    category: 'assembly',
    severity_suggestion: 2,
  },
  {
    type: 'disturbing_lineup',
    label_ar: 'إزعاج الطابور',
    label_en: 'Disturbing lineup',
    category: 'assembly',
    severity_suggestion: 2,
  },
  {
    type: 'late_to_assembly',
    label_ar: 'التأخر عن الطابور',
    label_en: 'Late to assembly',
    category: 'assembly',
    severity_suggestion: 1,
  },
  {
    type: 'improper_uniform',
    label_ar: 'الزي غير لائق',
    label_en: 'Improper uniform',
    category: 'assembly',
    severity_suggestion: 1,
  },
  // General violations
  {
    type: 'fighting',
    label_ar: 'الشجار',
    label_en: 'Fighting',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'bullying',
    label_ar: 'التنمر',
    label_en: 'Bullying',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'disrespect_teacher',
    label_ar: 'عدم احترام المعلم',
    label_en: 'Disrespect to teacher',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'disrespect_staff',
    label_ar: 'عدم احترام الموظفين',
    label_en: 'Disrespect to staff',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'vandalism',
    label_ar: 'التخريب',
    label_en: 'Vandalism',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'theft',
    label_ar: 'السرقة',
    label_en: 'Theft',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'smoking',
    label_ar: 'التدخين',
    label_en: 'Smoking',
    category: 'general',
    severity_suggestion: 3,
  },
  {
    type: 'custom',
    label_ar: 'مخصص (اكتب الوصف)',
    label_en: 'Custom (write description)',
    category: 'general',
    severity_suggestion: 2,
  },
];

export const SEVERITY_LEVELS: SeverityLevelInfo[] = [
  {
    level: 1,
    label_ar: 'المستوى 1 - الاحتفاظ معي',
    label_en: 'Level 1 - Keep with me',
    description_ar: 'سجل خاص. أنا فقط أراه. جيد للمخالفات الأولى أو الحوادث البسيطة.',
    description_en: 'Private log. Only I see it. Good for first offenses or minor incidents.',
    color: '#3B82F6',
    icon: 'user',
  },
  {
    level: 2,
    label_ar: 'المستوى 2 - مشاركة مع الإدارة',
    label_en: 'Level 2 - Share with administration',
    description_ar: 'الإدارة تراه في موجزها. لا يلزم اتخاذ إجراء منهم. للعلم فقط.',
    description_en: 'Admin sees it in their feed. No action required from them. Informational.',
    color: '#F59E0B',
    icon: 'users',
  },
  {
    level: 3,
    label_ar: 'المستوى 3 - طلب قرار',
    label_en: 'Level 3 - Request a decision',
    description_ar: 'يؤدي إلى تدفق التصعيد الكامل. يتلقى الطالب إشعارًا. يبدأ المؤقت.',
    description_en: 'Triggers full escalation flow. Student receives notification. Timer starts.',
    color: '#EF4444',
    icon: 'alert-triangle',
  },
];

export const ADMIN_DECISION_OPTIONS: AdminDecisionOption[] = [
  {
    type: 'verbal_warning',
    label_ar: 'تحذير شفهي',
    label_en: 'Verbal warning',
    requires_signature: false,
    requires_parent_notification: false,
  },
  {
    type: 'written_warning',
    label_ar: 'تحذير كتابي',
    label_en: 'Written warning',
    requires_signature: true,
    requires_parent_notification: true,
  },
  {
    type: 'parent_call',
    label_ar: 'اتصال بولي الأمر',
    label_en: 'Parent call scheduled',
    requires_signature: false,
    requires_parent_notification: true,
  },
  {
    type: 'detention',
    label_ar: 'احتجاز',
    label_en: 'Detention assigned',
    requires_signature: true,
    requires_parent_notification: true,
  },
  {
    type: 'suspension',
    label_ar: 'توصية بالإيقاف',
    label_en: 'Suspension recommended',
    requires_signature: true,
    requires_parent_notification: true,
  },
  {
    type: 'custom',
    label_ar: 'إجراء مخصص',
    label_en: 'Custom action',
    requires_signature: false,
    requires_parent_notification: false,
  },
];

// ─── HELPER FUNCTIONS ────────────────────────────────────────────────────────

export function getViolationLabel(type: ViolationType, lang: 'ar' | 'en' = 'ar'): string {
  const option = VIOLATION_OPTIONS.find(v => v.type === type);
  return option ? (lang === 'ar' ? option.label_ar : option.label_en) : type;
}

export function getSeverityLabel(level: SeverityLevel, lang: 'ar' | 'en' = 'ar'): string {
  const info = SEVERITY_LEVELS.find(s => s.level === level);
  return info ? (lang === 'ar' ? info.label_ar : info.label_en) : `Level ${level}`;
}

export function getDecisionLabel(decision: AdminDecision, lang: 'ar' | 'en' = 'ar'): string {
  const option = ADMIN_DECISION_OPTIONS.find(d => d.type === decision);
  return option ? (lang === 'ar' ? option.label_ar : option.label_en) : decision;
}

export function calculateRemainingTime(timer: TimerState): number {
  if (timer.status !== 'running') return 0;
  const elapsed = Date.now() - timer.started_at;
  const remaining = (timer.duration_seconds * 1000) - elapsed;
  return Math.max(0, Math.floor(remaining / 1000));
}

export function formatTimerDisplay(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getPatternSeverityColor(severity: 'low' | 'medium' | 'high'): string {
  switch (severity) {
    case 'low': return '#3B82F6';
    case 'medium': return '#F59E0B';
    case 'high': return '#EF4444';
  }
}
