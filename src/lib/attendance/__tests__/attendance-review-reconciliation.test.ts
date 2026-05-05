import {
  calculateStudentDailyAttendance,
  reconcilePeriodAttendanceSnapshot,
} from '../reconciliation';
import {
  getAttendanceStatusLabel,
  normalizeAttendanceStatus,
  type AttendanceRecord,
} from '../attendance-types';

const period = {
  id: 1,
  period_number: 1,
  period_name: 'Math',
  start_time: '08:00:00',
  end_time: '08:45:00',
};

describe('attendance review reconciliation', () => {
  it('does not display pending_review as the main attendance status', () => {
    const status = normalizeAttendanceStatus('pending_review');

    expect(status).toBe('unexcused_absent');
    expect(getAttendanceStatusLabel(status, 'en')).toBe('Unexcused Absence');
  });

  it('shows pending_review only as a review badge', () => {
    const record = {
      id: 'record-1',
      school_id: 'school-1',
      student_id: 1,
      date: '2026-05-05',
      attendance_status: 'unexcused_absent',
      review_status: 'pending_review',
      context_type: 'normal_attendance',
    } as AttendanceRecord;

    const result = reconcilePeriodAttendanceSnapshot({
      studentId: 1,
      date: '2026-05-05',
      period,
      attendanceRecord: record,
    });

    expect(result.displayStatus).toBe('unexcused_absent');
    expect(result.reviewStatus).toBe('pending_review');
    expect(result.badges).toContain('needs_review');
  });

  it('counts an approved exit during a period as present authorized context', () => {
    const result = reconcilePeriodAttendanceSnapshot({
      studentId: 1,
      date: '2026-05-05',
      period,
      attendanceRecord: {
        id: 'record-1',
        school_id: 'school-1',
        student_id: 1,
        date: '2026-05-05',
        attendance_status: 'unexcused_absent',
        review_status: 'normal',
      },
      approvedExits: [
        {
          id: 'exit-1',
          student_id: 1,
          requested_at: '2026-05-05T08:10:00',
          expected_return_at: '2026-05-05T08:35:00',
          returned_at: '2026-05-05T08:30:00',
          status: 'approved',
        },
      ],
    });

    expect(result.displayStatus).toBe('present');
    expect(result.contextType).toBe('authorized_exit');
    expect(result.badges).toContain('authorized_exit');
  });

  it('counts a teacher pickup during a period as present with context', () => {
    const result = reconcilePeriodAttendanceSnapshot({
      studentId: 1,
      date: '2026-05-05',
      period,
      teacherPickups: [
        {
          id: 'pickup-1',
          student_id: 1,
          picked_up_by: 'teacher-1',
          pickup_time: '2026-05-05T08:15:00',
          reason: 'Project work',
        },
      ],
    });

    expect(result.displayStatus).toBe('present');
    expect(result.contextType).toBe('teacher_pickup');
    expect(result.badges).toContain('teacher_pickup');
  });

  it('does not count daily absence when all missing periods are excused', () => {
    const summary = calculateStudentDailyAttendance([
      { status: 'present', contextType: 'normal_attendance' },
      { status: 'excused_absent', contextType: 'normal_attendance' },
    ]);

    expect(summary.unexcused_absent_periods).toBe(0);
    expect(summary.daily_absence_status).toBe('fully_excused');
  });

  it('counts daily absence when any period is unexcused', () => {
    const summary = calculateStudentDailyAttendance([
      { status: 'present', contextType: 'authorized_exit' },
      { status: 'unexcused_absent', contextType: 'normal_attendance' },
    ]);

    expect(summary.unexcused_absent_periods).toBe(1);
    expect(summary.daily_absence_status).toBe('has_unexcused_absence');
  });
});
