import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { cachedDashboardStats } from '@/lib/cache/supabase-turso-adapter';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user data
    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role, person_id')
      .eq('id', user.id)
      .single();

    if (!userData || userData.role !== 'teacher') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { school_id: schoolId, person_id: teacherId } = userData;
    const today = new Date().toISOString().split('T')[0];

    // Use Turso cache for dashboard stats
    return cachedDashboardStats(
      schoolId,
      `teacher_dashboard:${teacherId}:${today}`,
      async () => {
        // Run all queries in parallel
        const [
          { data: schedule },
          { data: attendanceSummary },
          { count: pendingExits },
          { count: pendingIncidents },
          { count: totalStudents },
          { data: recentActivity }
        ] = await Promise.all([
          // Get today's schedule
          supabase
            .from('class_sessions')
            .select(`
              id,
              subject,
              grade,
              section,
              room,
              schedule_templates!inner (
                period_number,
                period_name,
                start_time,
                end_time
              )
            `)
            .eq('teacher_id', String(teacherId))
            .eq('day_of_week', new Date().getDay())
            .eq('is_active', true)
            .order('schedule_templates(period_number)'),
          
          // Get attendance summary for today
          supabase
            .from('daily_attendance_summary')
            .select('computed_status')
            .eq('school_id', schoolId)
            .eq('date', today),
          
          // Get pending exits
          supabase
            .from('exit_requests')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('status', 'pending'),
          
          // Get pending incidents
          supabase
            .from('behavior_incidents')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('resolution_status', 'pending'),
          
          // Get total students
          supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('is_active', true),
          
          // Get recent activity
          supabase
            .from('exit_requests')
            .select('id, created_at, students!inner(full_name_ar, full_name_en)')
            .eq('school_id', schoolId)
            .gte('created_at', `${today}T00:00:00`)
            .order('created_at', { ascending: false })
            .limit(5)
        ]);

        // Process attendance summary
        const presentCount = attendanceSummary?.filter(s => s.computed_status === 'present').length || 0;
        const lateCount = attendanceSummary?.filter(s => s.computed_status === 'late').length || 0;
        const absentCount = attendanceSummary?.filter(s => s.computed_status === 'absent').length || 0;
        const excusedCount = attendanceSummary?.filter(s => s.computed_status === 'excused').length || 0;
        
        const studentsMarked = presentCount + lateCount + absentCount + excusedCount;
        const attendanceRate = totalStudents && totalStudents > 0
          ? Math.round((studentsMarked / totalStudents) * 100)
          : 0;

        // Process schedule
        const processedSchedule = (schedule || []).map((cls: any) => ({
          id: cls.id,
          subject: cls.subject,
          grade: cls.grade,
          section: cls.section,
          room: cls.room,
          period_number: cls.schedule_templates.period_number,
          period_name: cls.schedule_templates.period_name,
          start_time: cls.schedule_templates.start_time,
          end_time: cls.schedule_templates.end_time,
          attendance_taken: false, // TODO: Check if attendance taken
          present_count: 0,
          absent_count: 0,
          late_count: 0,
          total_students: 0,
        }));

        // Process recent activity
        const processedActivity = (recentActivity || []).map((exit: any) => ({
          type: 'exit',
          student: exit.students?.full_name_en || exit.students?.full_name_ar || 'Student',
          timestamp: exit.created_at,
        }));

        return {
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
        };
      },
      300 // 5 min cache
    );
  } catch (error) {

    console.error('Teacher dashboard API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
