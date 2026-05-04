import {
  calculateLateAbsenceEquivalentValue,
  computeDailyAttendanceFromPeriods,
  isAttendanceOfficerRole,
} from '../attendance-officer-policy';

const period = (period_number: number, current_status: string) => ({
  current_status,
  scanned_at: `2026-04-27T0${period_number}:00:00.000Z`,
  scan_sessions: { period_number },
});

describe('absence officer attendance policy', () => {
  it('allows only attendance_officer role', () => {
    expect(isAttendanceOfficerRole('attendance_officer')).toBe(true);
    expect(isAttendanceOfficerRole('absence_officer')).toBe(false);
    expect(isAttendanceOfficerRole('teacher')).toBe(false);
  });

  it('computes first-period absent plus present later as late', () => {
    expect(computeDailyAttendanceFromPeriods([
      period(1, 'absent'),
      period(2, 'present'),
      period(3, 'present'),
    ])).toMatchObject({
      computed_status: 'late',
      first_period_status: 'absent',
      late_count_today: 1,
    });
  });

  it('removes late effect when first period is changed to present', () => {
    expect(computeDailyAttendanceFromPeriods([
      period(1, 'present'),
      period(2, 'present'),
    ])).toMatchObject({
      computed_status: 'present',
      late_count_today: 0,
    });
  });

  it('removes late effect when first period is excused by default', () => {
    expect(computeDailyAttendanceFromPeriods([
      period(1, 'excused'),
      period(2, 'present'),
    ])).toMatchObject({
      computed_status: 'partial_absence',
      late_count_today: 0,
    });
  });

  it('can count excused first period as late when policy enables it', () => {
    expect(computeDailyAttendanceFromPeriods(
      [period(1, 'excused'), period(2, 'present')],
      { late_count_threshold: 5, excused_first_period_counts_as_late: true }
    )).toMatchObject({
      computed_status: 'late',
      late_count_today: 1,
    });
  });

  it('computes full-day absence and partial absence', () => {
    expect(computeDailyAttendanceFromPeriods([
      period(1, 'absent'),
      period(2, 'absent_without_excuse'),
    ])).toMatchObject({ computed_status: 'absent' });

    expect(computeDailyAttendanceFromPeriods([
      period(1, 'present'),
      period(2, 'absent'),
    ])).toMatchObject({ computed_status: 'partial_absence' });
  });

  it('calculates late-to-absence equivalent using configurable threshold', () => {
    expect(calculateLateAbsenceEquivalentValue(4, 5)).toBe(0);
    expect(calculateLateAbsenceEquivalentValue(5, 5)).toBe(1);
    expect(calculateLateAbsenceEquivalentValue(10, 5)).toBe(2);
    expect(calculateLateAbsenceEquivalentValue(15, 5)).toBe(3);
    expect(calculateLateAbsenceEquivalentValue(6, 3)).toBe(2);
  });
});
