export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'absent_without_excuse'
  | 'excused'
  | 'late';

export type ComputedDailyStatus =
  | 'present'
  | 'absent'
  | 'excused_absent'
  | 'late'
  | 'partial_absence';

export interface AbsencePolicy {
  late_count_threshold: number;
  first_period_late_counts_as_late?: boolean | null;
  excused_first_period_counts_as_late?: boolean | null;
}

export interface PeriodAttendanceForComputation {
  current_status?: string | null;
  status?: string | null;
  scanned_at?: string | null;
  scan_sessions?: {
    period_number?: number | null;
  } | null;
}

export interface DailyAttendanceComputation {
  computed_status: ComputedDailyStatus;
  first_period_status: AttendanceStatus | null;
  late_count_today: number;
  total_periods: number;
  present_periods: number;
  absent_periods: number;
  excused_periods: number;
}

export const DEFAULT_ABSENCE_POLICY: AbsencePolicy = {
  late_count_threshold: 5,
  first_period_late_counts_as_late: true,
  excused_first_period_counts_as_late: false,
};

export function normalizeAttendanceStatus(status: string | null | undefined): AttendanceStatus {
  if (status === 'present' || status === 'absent' || status === 'absent_without_excuse' || status === 'excused' || status === 'late') {
    return status;
  }

  if (status === 'excused_absent') {
    return 'excused';
  }

  return 'absent';
}

export function calculateLateAbsenceEquivalentValue(lateCount: number, threshold = DEFAULT_ABSENCE_POLICY.late_count_threshold): number {
  const safeThreshold = Number.isFinite(threshold) && threshold > 0 ? threshold : DEFAULT_ABSENCE_POLICY.late_count_threshold;
  return Math.floor(Math.max(0, lateCount) / safeThreshold);
}

export function computeDailyAttendanceFromPeriods(
  records: PeriodAttendanceForComputation[],
  policy: AbsencePolicy = DEFAULT_ABSENCE_POLICY
): DailyAttendanceComputation {
  const sortedRecords = [...records].sort((a, b) => {
    const periodA = a.scan_sessions?.period_number ?? Number.MAX_SAFE_INTEGER;
    const periodB = b.scan_sessions?.period_number ?? Number.MAX_SAFE_INTEGER;

    if (periodA !== periodB) {
      return periodA - periodB;
    }

    return String(a.scanned_at || '').localeCompare(String(b.scanned_at || ''));
  });

  const statuses = sortedRecords.map((record) => normalizeAttendanceStatus(record.current_status || record.status));
  const total_periods = statuses.length;
  const present_periods = statuses.filter((status) => status === 'present').length;
  const absent_periods = statuses.filter((status) => status === 'absent' || status === 'absent_without_excuse').length;
  const excused_periods = statuses.filter((status) => status === 'excused').length;
  const explicitLatePeriods = statuses.filter((status) => status === 'late').length;
  const first_period_status = statuses[0] || null;

  if (total_periods === 0) {
    return {
      computed_status: 'absent',
      first_period_status: null,
      late_count_today: 0,
      total_periods: 0,
      present_periods: 0,
      absent_periods: 0,
      excused_periods: 0,
    };
  }

  let computed_status: ComputedDailyStatus;
  let late_count_today = explicitLatePeriods;
  const firstPeriodLateRuleEnabled = policy.first_period_late_counts_as_late !== false;
  const excusedFirstPeriodCountsAsLate = policy.excused_first_period_counts_as_late === true;
  const firstPeriodUnexcusedAbsent = first_period_status === 'absent' || first_period_status === 'absent_without_excuse';
  const firstPeriodExcusedLate = first_period_status === 'excused' && excusedFirstPeriodCountsAsLate;
  const presentLater = statuses.slice(1).some((status) => status === 'present' || status === 'late');

  if (absent_periods === total_periods) {
    computed_status = 'absent';
  } else if (excused_periods === total_periods) {
    computed_status = 'excused_absent';
  } else if (firstPeriodLateRuleEnabled && presentLater && (firstPeriodUnexcusedAbsent || firstPeriodExcusedLate)) {
    computed_status = 'late';
    late_count_today += 1;
  } else if (present_periods + explicitLatePeriods === total_periods) {
    computed_status = explicitLatePeriods > 0 ? 'late' : 'present';
  } else if (present_periods > 0 || explicitLatePeriods > 0) {
    computed_status = 'partial_absence';
  } else {
    computed_status = 'absent';
  }

  return {
    computed_status,
    first_period_status,
    late_count_today,
    total_periods,
    present_periods,
    absent_periods,
    excused_periods,
  };
}

export function isAttendanceOfficerRole(role: string | null | undefined): boolean {
  return role === 'attendance_officer';
}
