/**
 * Attendance reconciliation logic.
 *
 * Approved exits, health/project cards, and teacher pickups are school-supervised
 * contexts. They display as present with context badges, not as absences.
 */

import { createClient } from '@/lib/supabase/server';
import type {
  AttendanceBadge,
  AttendanceContextType,
  AttendanceRecord,
  AttendanceStatus,
  DailyAbsenceStatus,
  ReviewStatus,
} from './attendance-types';
import {
  normalizeAttendanceStatus,
  normalizeReviewStatus,
} from './attendance-types';

export interface PeriodLike {
  id: string | number;
  period_number: number;
  period_name?: string | null;
  start_time: string;
  end_time: string;
  subject?: string | null;
  teacher_name?: string | null;
}

export interface ApprovedExitLike {
  id: string;
  student_id: number;
  destination_custom?: string | null;
  destination_id?: string | null;
  requested_by?: string | null;
  requested_at?: string | null;
  expected_return_at?: string | null;
  returned_at?: string | null;
  actual_return_at?: string | null;
  return_verified_by?: string | null;
  approved_by?: string | null;
  status?: string | null;
  reason?: string | null;
  users?: { full_name_ar?: string | null; full_name_en?: string | null } | null;
  approver?: { full_name_ar?: string | null; full_name_en?: string | null } | null;
}

export interface TeacherPickupLike {
  id: string;
  student_id: number;
  picked_up_by: string;
  pickup_time: string;
  return_time?: string | null;
  reason?: string | null;
  users?: { full_name_ar?: string | null; full_name_en?: string | null } | null;
}

export interface ActiveCardLike {
  id: string;
  student_id: number;
  card_type?: string | null;
  condition_type?: string | null;
  valid_from?: string | null;
  expires_at?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

export interface ReconciliationContext {
  approvedExit?: {
    id: string;
    destination: string;
    approvedBy?: string | null;
    approvedByName?: string;
    exitTime?: string | null;
    expectedReturn?: string | null;
    returnedAt?: string | null;
    status?: string | null;
    reason?: string | null;
  };
  teacherPickup?: {
    id: string;
    pickedUpBy: string;
    teacherName?: string;
    reason?: string | null;
    time: string;
    returnedAt?: string | null;
  };
  activeCard?: {
    type: 'health_card' | 'exit_card' | 'project_card';
    id: string;
    validUntil?: string | null;
  };
  originalRecord?: AttendanceRecord;
}

export interface ReconciledAttendance {
  displayStatus: AttendanceStatus;
  reviewStatus: ReviewStatus;
  contextType: AttendanceContextType;
  contextRefId?: string;
  badges: AttendanceBadge[];
  needsReview: boolean;
  reviewReason?: string;
  context?: ReconciliationContext;
}

function toDateTime(date: string, time: string) {
  return new Date(`${date}T${time}`);
}

function rangesOverlap(startA: Date, endA: Date, startB: Date, endB: Date) {
  return startA <= endB && endA >= startB;
}

function exitEndTime(exit: ApprovedExitLike) {
  if (exit.returned_at) return new Date(exit.returned_at);
  if (exit.actual_return_at) return new Date(exit.actual_return_at);
  if (exit.expected_return_at) return new Date(exit.expected_return_at);
  const requestedAt = exit.requested_at ? new Date(exit.requested_at) : new Date(0);
  return new Date(requestedAt.getTime() + 60 * 60 * 1000);
}

function cardType(card: ActiveCardLike): 'health_card' | 'exit_card' | 'project_card' {
  const raw = String(card.card_type ?? card.condition_type ?? 'project');
  if (raw.includes('project')) return 'project_card';
  if (raw.includes('exit')) return 'exit_card';
  return 'health_card';
}

function activeCardContextType(type: ReturnType<typeof cardType>): AttendanceContextType {
  if (type === 'project_card') return 'project_exit_card';
  if (type === 'exit_card') return 'project_exit_card';
  return 'health_card_privilege';
}

export function reconcilePeriodAttendanceSnapshot(params: {
  studentId: number;
  date: string;
  period: PeriodLike;
  attendanceRecord?: AttendanceRecord | null;
  approvedExits?: ApprovedExitLike[];
  teacherPickups?: TeacherPickupLike[];
  activeCards?: ActiveCardLike[];
}): ReconciledAttendance {
  const { studentId, date, period, attendanceRecord } = params;
  const periodStart = toDateTime(date, period.start_time);
  const periodEnd = toDateTime(date, period.end_time);

  const overlappingExit = params.approvedExits?.find((exit) => {
    if (exit.student_id !== studentId || !exit.requested_at) return false;
    return rangesOverlap(new Date(exit.requested_at), exitEndTime(exit), periodStart, periodEnd);
  });

  if (overlappingExit) {
    const badges: AttendanceBadge[] = ['authorized_exit'];
    let needsReview = normalizeReviewStatus(attendanceRecord?.review_status) === 'pending_review';
    let reviewReason: string | undefined;
    const returnedAt = overlappingExit.returned_at ?? overlappingExit.actual_return_at ?? null;

    if (!returnedAt) {
      badges.push('return_not_confirmed');
      needsReview = true;
      reviewReason = 'Student return from approved exit is not confirmed';
    } else if (
      overlappingExit.expected_return_at &&
      new Date(returnedAt) > new Date(overlappingExit.expected_return_at)
    ) {
      badges.push('late_return');
      needsReview = true;
      reviewReason = 'Student returned late from approved exit';
    }

    if (needsReview) badges.push('needs_review');

    return {
      displayStatus: 'present',
      reviewStatus: normalizeReviewStatus(attendanceRecord?.review_status),
      contextType: 'authorized_exit',
      contextRefId: overlappingExit.id,
      badges: Array.from(new Set(badges)),
      needsReview,
      reviewReason,
      context: {
        approvedExit: {
          id: overlappingExit.id,
          destination: overlappingExit.destination_custom ?? overlappingExit.destination_id ?? 'غير محدد',
          approvedBy: overlappingExit.approved_by ?? overlappingExit.requested_by,
          approvedByName:
            overlappingExit.approver?.full_name_ar ??
            overlappingExit.users?.full_name_ar ??
            overlappingExit.approver?.full_name_en ??
            overlappingExit.users?.full_name_en ??
            undefined,
          exitTime: overlappingExit.requested_at,
          expectedReturn: overlappingExit.expected_return_at,
          returnedAt,
          status: overlappingExit.status,
          reason: overlappingExit.reason,
        },
        originalRecord: attendanceRecord ?? undefined,
      },
    };
  }

  const pickup = params.teacherPickups?.find((item) => {
    if (item.student_id !== studentId || !item.pickup_time) return false;
    return rangesOverlap(new Date(item.pickup_time), item.return_time ? new Date(item.return_time) : periodEnd, periodStart, periodEnd);
  });

  if (pickup) {
    return {
      displayStatus: 'present',
      reviewStatus: normalizeReviewStatus(attendanceRecord?.review_status),
      contextType: 'teacher_pickup',
      contextRefId: pickup.id,
      badges: ['teacher_pickup'],
      needsReview: false,
      context: {
        teacherPickup: {
          id: pickup.id,
          pickedUpBy: pickup.picked_up_by,
          teacherName: pickup.users?.full_name_ar ?? pickup.users?.full_name_en ?? undefined,
          reason: pickup.reason,
          time: pickup.pickup_time,
          returnedAt: pickup.return_time,
        },
        originalRecord: attendanceRecord ?? undefined,
      },
    };
  }

  const activeCard = params.activeCards?.find((card) => card.student_id === studentId);
  if (activeCard) {
    const type = cardType(activeCard);
    const badge = type === 'health_card' ? 'health_card_privilege' : 'project_exit_card';

    return {
      displayStatus: 'present',
      reviewStatus: normalizeReviewStatus(attendanceRecord?.review_status),
      contextType: activeCardContextType(type),
      contextRefId: activeCard.id,
      badges: [badge],
      needsReview: false,
      context: {
        activeCard: {
          type,
          id: activeCard.id,
          validUntil: activeCard.expires_at ?? activeCard.end_date,
        },
        originalRecord: attendanceRecord ?? undefined,
      },
    };
  }

  if (attendanceRecord) {
    const reviewStatus = normalizeReviewStatus(attendanceRecord.review_status);
    const badges: AttendanceBadge[] = [];
    if (attendanceRecord.is_late) badges.push('late');
    if (reviewStatus === 'pending_review') badges.push('needs_review');

    return {
      displayStatus: normalizeAttendanceStatus(
        attendanceRecord.attendance_status ??
          attendanceRecord.current_status ??
          attendanceRecord.status
      ),
      reviewStatus,
      contextType: (attendanceRecord.context_type as AttendanceContextType) || 'normal_attendance',
      contextRefId: attendanceRecord.context_ref_id ?? undefined,
      badges,
      needsReview: reviewStatus === 'pending_review',
      context: { originalRecord: attendanceRecord },
    };
  }

  return {
    displayStatus: 'unexcused_absent',
    reviewStatus: 'pending_review',
    contextType: 'normal_attendance',
    badges: ['needs_review'],
    needsReview: true,
    reviewReason: 'No attendance record found for this period',
  };
}

export async function reconcilePeriodAttendance(
  studentId: number,
  schoolId: string,
  date: string,
  periodId: string | number,
  periodNumber: number,
  periodStartTime: string,
  periodEndTime: string
): Promise<ReconciledAttendance> {
  const supabase = await createClient();
  const period = {
    id: periodId,
    period_number: periodNumber,
    start_time: periodStartTime,
    end_time: periodEndTime,
  };

  const [{ data: attendanceRecord }, { data: exits }, { data: healthCards }] = await Promise.all([
    (supabase.from('attendance_records') as any)
      .select('*')
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .eq('date', date)
      .or(`period_id.eq.${periodId},period_number.eq.${periodNumber}`)
      .maybeSingle(),
    supabase
      .from('exit_requests')
      .select('*, users:requested_by(full_name_ar, full_name_en), approver:approved_by(full_name_ar, full_name_en)')
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .in('status', ['approved', 'returned', 'overdue'])
      .gte('requested_at', `${date}T00:00:00`)
      .lte('requested_at', `${date}T23:59:59`),
    (supabase.from('health_cards') as any)
      .select('id, student_id, card_type, condition_type, expires_at, end_date')
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .or(`expires_at.is.null,expires_at.gte.${date}T00:00:00,end_date.is.null,end_date.gte.${date}`),
  ]);

  let teacherPickups: TeacherPickupLike[] = [];
  const pickupResult = await (supabase as any)
    .from('exit_requests')
    .select('id, student_id, requested_by, requested_at, returned_at, reason, profiles:requested_by(full_name_ar, full_name_en)')
    .eq('student_id', studentId)
    .eq('school_id', schoolId)
    .gte('requested_at', `${date}T00:00:00`)
    .lte('requested_at', `${date}T23:59:59`);

  if (!pickupResult.error) {
    teacherPickups = pickupResult.data ?? [];
  }

  return reconcilePeriodAttendanceSnapshot({
    studentId,
    date,
    period,
    attendanceRecord,
    approvedExits: exits ?? [],
    teacherPickups,
    activeCards: healthCards ?? [],
  });
}

export function calculateStudentDailyAttendance(
  periodStatuses: Array<{ status: AttendanceStatus; contextType: AttendanceContextType; isLate?: boolean }>
) {
  const totalPeriods = periodStatuses.length;
  const authorizedExitPeriods = periodStatuses.filter((p) =>
    ['authorized_exit', 'teacher_pickup', 'health_card_privilege', 'project_exit_card'].includes(p.contextType)
  ).length;
  const excusedAbsentPeriods = periodStatuses.filter((p) => p.status === 'excused_absent').length;
  const unexcusedAbsentPeriods = periodStatuses.filter((p) => p.status === 'unexcused_absent').length;
  const latePeriods = periodStatuses.filter((p) => p.isLate).length;
  const presentPeriods = periodStatuses.filter((p) => p.status === 'present').length;

  let dailyAbsenceStatus: DailyAbsenceStatus = 'not_absent';
  if (unexcusedAbsentPeriods > 0) {
    dailyAbsenceStatus =
      unexcusedAbsentPeriods === totalPeriods ? 'full_day_absent' : 'has_unexcused_absence';
  } else if (excusedAbsentPeriods > 0) {
    dailyAbsenceStatus = 'fully_excused';
  }

  return {
    total_periods: totalPeriods,
    present_periods: presentPeriods,
    authorized_exit_periods: authorizedExitPeriods,
    excused_absent_periods: excusedAbsentPeriods,
    unexcused_absent_periods: unexcusedAbsentPeriods,
    late_periods: latePeriods,
    daily_absence_status: dailyAbsenceStatus,
  };
}

export function calculateDailyAbsence(
  periodStatuses: Array<{ status: AttendanceStatus; contextType: AttendanceContextType }>
): DailyAbsenceStatus {
  return calculateStudentDailyAttendance(periodStatuses).daily_absence_status;
}
