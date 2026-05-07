import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/attendance/period-grid
 * 
 * Fetch period-level attendance grid for a class/date
 * Returns 8 periods + daily absence status per student
 * 
 * Query params:
 * - date: YYYY-MM-DD
 * - grade: string
 * - section: string
 * - schoolId: UUID
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const date = searchParams.get('date');
  const grade = searchParams.get('grade');
  const section = searchParams.get('section');
  const schoolId = searchParams.get('schoolId');

  if (!date || !grade || !section || !schoolId) {
    return NextResponse.json(
      { error: 'Missing required params: date, grade, section, schoolId' },
      { status: 400 }
    );
  }

  try {
    // 1. Get all students in this class
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('id, full_name_ar, full_name_en, student_id_number')
      .eq('school_id', schoolId)
      .eq('grade', grade)
      .eq('section', section)
      .eq('is_active', true)
      .order('full_name_ar');

    if (studentsError) throw studentsError;

    // 2. Get schedule periods for this date
    const dayOfWeek = new Date(date).getDay();
    const { data: periods, error: periodsError } = await supabase
      .from('day_templates') /* TODO: Review if periods table is needed */
      .select('id, period_number, period_name, start_time, end_time, period_type')
      .eq('school_id', schoolId)
      .eq('day_of_week', dayOfWeek)
      .eq('is_active', true)
      .eq('period_type', 'class')
      .order('period_number');

    if (periodsError) throw periodsError;

    // 3. Get all attendance records for this date/class
    const studentIds = students?.map(s => s.id) || [];
    const { data: attendanceRecords, error: attendanceError } = await supabase
      .from('attendance_records')
      .select(`
        id,
        student_id,
        attendance_status,
        review_status,
        context_type,
        context_ref_id,
        period_id,
        period_number,
        is_late,
        late_minutes,
        scanned_at,
        edited_by_user_id,
        edited_at,
        edit_reason,
        notes
      `)
      .eq('school_id', schoolId)
      .eq('date', date)
      .in('student_id', studentIds);

    if (attendanceError) throw attendanceError;

    // 4. Get approved exits for this date/class
    const { data: exits, error: exitsError } = await supabase
      .from('exit_requests')
      .select(`
        id,
        student_id,
        destination_custom,
        requested_at,
        expected_return_at,
        actual_return_at,
        status
      `)
      .eq('school_id', schoolId)
      .in('student_id', studentIds)
      .gte('requested_at', `${date}T00:00:00`)
      .lte('requested_at', `${date}T23:59:59`)
      .eq('status', 'approved');

    if (exitsError) throw exitsError;

    // 5. Build period grid
    const grid = students?.map(student => {
      const studentAttendance = attendanceRecords?.filter(a => a.student_id === student.id) || [];
      const studentExits = exits?.filter(e => e.student_id === student.id) || [];

      // Map periods to attendance status
      const periodStatuses = periods?.map(period => {
        // Find attendance record for this period
        let record = studentAttendance.find(
          a => a.period_id === period.id || a.period_number === period.period_number
        );

        // If no record, check if student had approved exit during this period
        if (!record) {
          const exitDuringPeriod = studentExits.find(exit => {
            const exitTime = new Date(exit.requested_at);
            const periodStart = new Date(`${date}T${period.start_time}`);
            const periodEnd = new Date(`${date}T${period.end_time}`);
            return exitTime <= periodEnd && (!exit.actual_return_at || new Date(exit.actual_return_at) >= periodStart);
          });

          if (exitDuringPeriod) {
            return {
              periodId: period.id,
              periodNumber: period.period_number,
              periodName: period.period_name,
              status: 'present',
              contextType: 'authorized_exit',
              contextRefId: exitDuringPeriod.id,
              badges: ['authorized_exit'],
              needsReview: !exitDuringPeriod.actual_return_at,
              details: {
                destination: exitDuringPeriod.destination_custom,
                expectedReturn: exitDuringPeriod.expected_return_at,
                actualReturn: exitDuringPeriod.actual_return_at,
              }
            };
          }

          // No record and no exit = unexcused absent
          return {
            periodId: period.id,
            periodNumber: period.period_number,
            periodName: period.period_name,
            status: 'unexcused_absent',
            contextType: 'normal_attendance',
            badges: [],
            needsReview: true,
            details: null
          };
        }

        // Build badges
        const badges: string[] = [];
        if (record.review_status === 'pending_review') {
          badges.push('needs_review');
        }
        if (record.is_late) {
          badges.push('late');
        }
        if (record.context_type && record.context_type !== 'normal_attendance') {
          badges.push(record.context_type);
        }

        return {
          periodId: period.id,
          periodNumber: period.period_number,
          periodName: period.period_name,
          recordId: record.id,
          status: record.attendance_status,
          contextType: record.context_type,
          contextRefId: record.context_ref_id,
          badges,
          needsReview: record.review_status === 'pending_review',
          isLate: record.is_late,
          lateMinutes: record.late_minutes,
          editedBy: record.edited_by_user_id,
          editedAt: record.edited_at,
          editReason: record.edit_reason,
          notes: record.notes,
          details: null
        };
      }) || [];

      // Calculate daily absence
      const unexcusedCount = periodStatuses.filter(p => p.status === 'unexcused_absent').length;
      const excusedCount = periodStatuses.filter(p => p.status === 'excused_absent').length;
      const presentCount = periodStatuses.filter(p => p.status === 'present').length;
      
      const dailyAbsence = unexcusedCount > 0 ? 'has_unexcused' : 
                          excusedCount === periodStatuses.length ? 'fully_excused' :
                          presentCount === periodStatuses.length ? 'not_absent' :
                          'partial';

      return {
        student: {
          id: student.id,
          fullNameAr: student.full_name_ar,
          fullNameEn: student.full_name_en,
          studentIdNumber: student.student_id_number,
        },
        periods: periodStatuses,
        dailyAbsence,
        summary: {
          total: periodStatuses.length,
          present: presentCount,
          excused: excusedCount,
          unexcused: unexcusedCount,
        }
      };
    }) || [];

    return NextResponse.json({
      success: true,
      data: {
        date,
        grade,
        section,
        periods: periods?.map(p => ({
          id: p.id,
          number: p.period_number,
          name: p.period_name,
          startTime: p.start_time,
          endTime: p.end_time,
        })) || [],
        students: grid,
      }
    });

  } catch (error) {


    console.error('Error fetching period grid:', error);
    return NextResponse.json(
      { error: 'Failed to fetch attendance grid' },
      { status: 500 }
    );
  }
}
