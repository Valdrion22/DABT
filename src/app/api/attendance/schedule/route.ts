import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * GET /api/attendance/schedule
 * Get teacher's schedule for today with attendance status
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = (await createClient()) as any;

    // Get current user (secure method)
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = user.id;

    // Get school_id from users table
    const { data: userData, error: userDataError } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', userId)
      .single();

    if (userDataError || !userData || !(userData as any).school_id) {
      return NextResponse.json(
        { success: false, error: 'No school ID found for user' },
        { status: 403 }
      );
    }

    const schoolId = (userData as any).school_id as string;

    // Get today's day of week (0 = Sunday, 6 = Saturday)
    const today = new Date();
    const dayOfWeek = today.getDay();

    // Get class sessions for this teacher and day
    const { data: classSessions, error: sessionsError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        period_id,
        day_of_week,
        schedule_templates (
          period_number,
          period_name,
          start_time,
          end_time,
          period_type
        )
      `)
      .eq('school_id', schoolId)
      .eq('teacher_id', userId)
      .eq('day_of_week', dayOfWeek);

    if (sessionsError) {
      console.error('Error fetching class sessions:', sessionsError);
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
      .eq('session_date', todayDate)
      .eq('mode', 'attendance');

    // Create a map of attendance sessions by class
    const sessionMap = new Map();
    if (sessions) {
      sessions.forEach((session: any) => {
        const key = `${session.grade}-${session.section}-${session.period_number}`;
        sessionMap.set(key, session);
      });
    }

    // Get current time for status determination
    const currentTime = today.toTimeString().slice(0, 5); // HH:MM format

    // Map class sessions to response format
    const mappedSchedule: any[] = (classSessions || []).map((classSession: any) => {
      const period = classSession.schedule_templates;
      if (!period) return null;

      const key = `${classSession.grade}-${classSession.section}-${period.period_number}`;
      const session = sessionMap.get(key);
      
      // Determine status based on time
      let status: 'past' | 'current' | 'upcoming' = 'upcoming';
      if (currentTime >= period.end_time) {
        status = 'past';
      } else if (currentTime >= period.start_time && currentTime < period.end_time) {
        status = 'current';
      }

      return {
        id: classSession.id.toString(),
        period_number: period.period_number,
        subject: classSession.subject,
        grade: classSession.grade,
        section: classSession.section,
        start_time: period.start_time,
        end_time: period.end_time,
        session_id: session?.id || null,
        attendance_taken: session?.status === 'completed',
        present_count: session?.unique_students || 0,
        total_students: 0, // Will be calculated from students table
        status,
      };
    }).filter(Boolean) as any[]; // Remove nulls

    // PERFORMANCE FIX: Batch student counts in single query instead of N+1
    if (mappedSchedule.length > 0) {
      // Get unique grade-section combinations
      const uniqueClasses = [...new Set(mappedSchedule.map(cls => `${cls.grade}-${cls.section}`))];
      
      // Fetch all student counts in parallel
      const countPromises = uniqueClasses.map(async (classKey) => {
        const [grade, section] = String(classKey).split('-');
        const { count } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('grade', grade)
          .eq('section', section)
          .eq('is_active', true);
        return { classKey, count: count || 0 };
      });
      
      const counts = await Promise.all(countPromises);
      const countMap = new Map(counts.map(c => [c.classKey, c.count]));
      
      // Apply counts to schedule
      mappedSchedule.forEach(cls => {
        const key = `${cls.grade}-${cls.section}`;
        cls.total_students = countMap.get(key) || 0;
      });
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
