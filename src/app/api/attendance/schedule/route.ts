import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * GET /api/attendance/schedule
 * Get teacher's schedule for today with attendance status
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { session: authSession } } = await supabase.auth.getSession();
    if (!authSession) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const schoolId = authSession.user.user_metadata?.school_id;
    const userId = authSession.user.id;

    if (!schoolId) {
      return NextResponse.json(
        { success: false, error: 'No school ID found' },
        { status: 403 }
      );
    }

    // Get teacher info
    const { data: teacher } = await supabase
      .from('users')
      .select('person_id')
      .eq('id', userId)
      .single();

    if (!teacher?.person_id) {
      return NextResponse.json(
        { success: false, error: 'Teacher not found' },
        { status: 404 }
      );
    }

    // Get today's day of week
    const today = new Date();
    const dayOfWeek = today.getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];

    // Get schedule templates for this teacher and day
    const { data: schedule, error: scheduleError } = await supabase
      .from('schedule_templates')
      .select('*')
      .eq('school_id', schoolId)
      .eq('teacher_id', teacher.person_id)
      .eq('day_of_week', dayName)
      .eq('is_active', true)
      .order('period_number');

    if (scheduleError) {
      console.error('Error fetching schedule:', scheduleError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch schedule' },
        { status: 500 }
      );
    }

    // Get today's attendance sessions
    const todayDate = today.toISOString().split('T')[0];
    const { data: sessions } = await supabase
      .from('scan_sessions')
      .select('id, grade, section, subject, period_number, unique_students, status')
      .eq('school_id', schoolId)
      .eq('teacher_id', teacher.person_id)
      .eq('session_date', todayDate)
      .eq('mode', 'attendance');

    // Create a map of attendance sessions by period
    const sessionMap = new Map();
    if (sessions) {
      sessions.forEach(session => {
        const key = `${session.grade}-${session.section}-${session.period_number}`;
        sessionMap.set(key, session);
      });
    }

    // Get current time for status determination
    const currentTime = today.toTimeString().slice(0, 5); // HH:MM format

    // Map schedule to response format
    const mappedSchedule = (schedule || []).map((period: any) => {
      const key = `${period.grade}-${period.section}-${period.period_number}`;
      const session = sessionMap.get(key);
      
      // Determine status based on time
      let status: 'past' | 'current' | 'upcoming' = 'upcoming';
      if (currentTime >= period.end_time) {
        status = 'past';
      } else if (currentTime >= period.start_time && currentTime < period.end_time) {
        status = 'current';
      }

      return {
        id: period.id.toString(),
        period_number: period.period_number,
        subject: period.subject_name || 'Unknown',
        grade: period.grade,
        section: period.section,
        start_time: period.start_time,
        end_time: period.end_time,
        session_id: session?.id || null,
        attendance_taken: session?.status === 'completed',
        present_count: session?.unique_students || 0,
        total_students: 0, // Will be calculated from students table
        status,
      };
    });

    // Get student counts for each class
    for (const cls of mappedSchedule) {
      const { count } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('grade', cls.grade)
        .eq('section', cls.section)
        .eq('is_active', true);

      cls.total_students = count || 0;
    }

    return NextResponse.json({
      success: true,
      schedule: mappedSchedule,
      total: mappedSchedule.length,
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
