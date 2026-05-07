/**
 * Attendance Type Definitions
 * Separates visible attendance status from internal review workflow status.
 */

export type AttendanceStatus = 'present' | 'excused_absent' | 'unexcused_absent';

export type ReviewStatus = 'normal' | 'pending_review' | 'reviewed' | 'corrected';

export type AttendanceContextType =
  | 'normal_attendance'
  | 'authorized_exit'
  | 'teacher_pickup'
  | 'health_card_privilege'
  | 'project_exit_card';

export type AttendanceBadge =
  | 'needs_review'
  | 'late'
  | 'authorized_exit'
  | 'teacher_pickup'
  | 'health_card_privilege'
  | 'project_exit_card'
  | 'late_return'
  | 'return_not_confirmed';

export type DailyAbsenceStatus =
  | 'not_absent'
  | 'has_unexcused_absence'
  | 'full_day_absent'
  | 'fully_excused'
  | 'partial'
  | 'has_unexcused';

export interface AttendanceRecord {
  id: string;
  school_id: string;
  student_id: number;
  date: string;
  period_id?: string | number | null;
  period_number?: number | null;
  status?: string | null;
  current_status?: string | null;
  attendance_status?: string | null;
  review_status?: string | null;
  context_type?: string | null;
  context_ref_id?: string | null;
  scanned_at?: string | null;
  marked_at?: string | null;
  is_late?: boolean | null;
  late_minutes?: number | null;
  original_status?: string | null;
  edited_by_user_id?: string | null;
  edited_at?: string | null;
  edit_reason?: string | null;
  notes?: string | null;
  scanned_by?: string | null;
  marked_by_user_id?: string | null;
  scan_method?: string | null;
  session_id?: string | null;
}

export interface PeriodAttendanceCell {
  periodId: string | number;
  periodNumber: number;
  periodName?: string;
  subject?: string;
  teacherName?: string;
  startTime?: string;
  endTime?: string;
  recordId?: string;
  status: AttendanceStatus;
  reviewStatus: ReviewStatus;
  contextType: AttendanceContextType;
  contextRefId?: string;
  badges: AttendanceBadge[];
  needsReview: boolean;
  reviewReason?: string;
  isLate?: boolean;
  lateMinutes?: number;
  editedBy?: string;
  editedAt?: string;
  editReason?: string;
  notes?: string;
  markedBy?: string;
  markedAt?: string;
  details?: unknown;
}

export interface StudentPeriodGrid {
  student: {
    id: number;
    fullNameAr: string;
    fullNameEn: string;
    studentIdNumber?: string;
  };
  periods: PeriodAttendanceCell[];
  dailyAbsence: DailyAbsenceStatus;
  summary: {
    total: number;
    present: number;
    authorizedExit: number;
    excused: number;
    unexcused: number;
    late: number;
  };
}

export interface AttendanceEditRequest {
  recordId?: string;
  studentId: number;
  date: string;
  periodId: string | number;
  periodNumber: number;
  newStatus: AttendanceStatus;
  reason: string;
  notes?: string;
  schoolId: string;
  editedBy: string;
}

export interface AttendanceAuditLog {
  id: string;
  attendance_record_id: string;
  student_id: number;
  school_id: string;
  date: string;
  period_id?: string;
  period_number?: number;
  old_status: AttendanceStatus;
  new_status: AttendanceStatus;
  old_review_status?: ReviewStatus;
  new_review_status?: ReviewStatus;
  changed_by_user_id: string;
  change_reason: string;
  notes?: string;
  created_at: string;
}

export function normalizeAttendanceStatus(value: unknown): AttendanceStatus {
  switch (String(value ?? '').toLowerCase()) {
    case 'late':
      return 'present';
    case 'excused_absent':
    case 'excused':
      return 'excused_absent';
    case 'unexcused_absent':
    case 'absent':
    case 'pending_review':
    case 'unexcused_absent':
    default:
      return 'unexcused_absent';
  }
}

export function normalizeReviewStatus(value: unknown): ReviewStatus {
  switch (String(value ?? 'pending_review').toLowerCase()) {
    case 'pending_review':
    case 'reviewed':
    case 'corrected':
    case 'normal':
      return value as ReviewStatus;
    default:
      return 'normal';
  }
}

export function toLegacyAttendanceStatus(status: AttendanceStatus): 'present' | 'absent' | 'excused' {
  if (status === 'present') return 'present';
  if (status === 'excused_absent') return 'excused';
  return 'absent';
}

export function getAttendanceStatusLabel(status: unknown, lang: 'ar' | 'en'): string {
  const labels: Record<AttendanceStatus, { ar: string; en: string }> = {
    present: { ar: 'حاضر', en: 'Present' },
    excused_absent: { ar: 'غائب بعذر', en: 'Excused Absence' },
    unexcused_absent: { ar: 'غائب بدون عذر', en: 'Unexcused Absence' },
  };

  return labels[normalizeAttendanceStatus(status)][lang];
}

export function getBadgeLabel(badge: AttendanceBadge | string, lang: 'ar' | 'en'): string {
  const labels: Record<AttendanceBadge, { ar: string; en: string }> = {
    needs_review: { ar: 'يحتاج مراجعة', en: 'Needs Review' },
    late: { ar: 'متأخر', en: 'Late' },
    authorized_exit: { ar: 'خارج بإذن', en: 'Authorized Exit' },
    teacher_pickup: { ar: 'تم أخذه بإذن', en: 'Picked Up by Teacher' },
    health_card_privilege: { ar: 'بطاقة صحية', en: 'Health Card' },
    project_exit_card: { ar: 'بطاقة خروج/مشروع', en: 'Project/Exit Card' },
    late_return: { ar: 'تأخر في العودة', en: 'Late Return' },
    return_not_confirmed: { ar: 'لم يتم تأكيد العودة', en: 'Return Not Confirmed' },
  };

  return labels[badge as AttendanceBadge]?.[lang] ?? String(badge);
}

export function getDailyAbsenceLabel(status: DailyAbsenceStatus | string, lang: 'ar' | 'en'): string {
  const normalized = status === 'has_unexcused' ? 'has_unexcused_absence' : status;
  const labels: Record<string, { ar: string; en: string }> = {
    not_absent: { ar: 'لا', en: 'No' },
    has_unexcused_absence: { ar: 'نعم', en: 'Yes' },
    full_day_absent: { ar: 'غياب كامل', en: 'Full Day Absent' },
    fully_excused: { ar: 'معذور', en: 'Excused' },
    partial: { ar: 'جزئي', en: 'Partial' },
  };

  return labels[normalized]?.[lang] ?? '-';
}
