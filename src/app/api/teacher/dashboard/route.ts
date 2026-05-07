import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAuthContext } from '@/lib/supabase/auth';

export async function GET() {
  try {
    const authContext = await getAuthContext();

    if (!authContext) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!authContext.roles.includes('teacher')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const supabase = await createClient();
    const today = new Date().toISOString().split('T')[0];

    const [
      { data: schedule },
      { data: attendanceSummary },
      { count: pendingExits },
      { count: pendingIncidents },
      { count: totalStudents },
      { data: recentActivity },
    ] = await Promise.all([
      supabase
        .from('teacher_schedules')
        .select('id, classes(name), sections(name), periods(period_number, name, starts_at, ends_at)')
        .eq('school_id', authContext.schoolId)
        .eq('teacher_profile_id', authContext.profile.id)
        .eq('is_active', true),
      supabase
        .from('attendance_daily_summary')
        .select('status')
        .eq('school_id', authContext.schoolId)
        .eq('attendance_date', today),
      supabase
        .from('exit_requests')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', authContext.schoolId)
        .eq('status', 'open'),
      supabase
        .from('behavior_records')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', authContext.schoolId)
        .gte('occurred_at', `${today}T00:00:00`),
      supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', authContext.schoolId)
        .eq('is_active', true),
      supabase
        .from('exit_requests')
        .select('id, created_at, students(full_name_ar, full_name_en)')
        .eq('school_id', authContext.schoolId)
        .gte('created_at', `${today}T00:00:00`)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    const presentCount = attendanceSummary?.filter((row: any) => row.status === 'present').length || 0;
    const lateCount = attendanceSummary?.filter((row: any) => row.status === 'late').length || 0;
    const absentCount = attendanceSummary?.filter((row: any) => row.status === 'absent').length || 0;
    const excusedCount = attendanceSummary?.filter((row: any) => row.status === 'excused').length || 0;
    const studentsMarked = presentCount + lateCount + absentCount + excusedCount;
    const attendanceRate = totalStudents && totalStudents > 0 ? Math.round((studentsMarked / totalStudents) * 100) : 0;

    const processedSchedule = (schedule || []).map((row: any) => ({
      id: row.id,
      subject: '',
      grade: row.classes?.name ?? '',
      section: row.sections?.name ?? '',
      room: '',
      period_number: row.periods?.period_number ?? 0,
      period_name: row.periods?.name ?? '',
      start_time: row.periods?.starts_at ?? '',
      end_time: row.periods?.ends_at ?? '',
      attendance_taken: false,
      present_count: 0,
      absent_count: 0,
      late_count: 0,
      total_students: 0,
    }));

    const processedActivity = (recentActivity || []).map((exit: any) => ({
      type: 'exit',
      student: exit.students?.full_name_en || exit.students?.full_name_ar || 'Student',
      timestamp: exit.created_at,
    }));

    return NextResponse.json({
      stats: {
        totalStudents: totalStudents || 0,
        studentsMarked,
        attendanceRate,
        presentCount,
        lateCount,
        absentCount,
        excusedCount,
        classesToday: processedSchedule.length,
        pendingExits: pendingExits || 0,
        pendingIncidents: pendingIncidents || 0,
        needsAttention: pendingIncidents || 0,
      },
      schedule: processedSchedule,
      activity: processedActivity,
    });
  } catch (error) {
    console.error('Teacher dashboard API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
