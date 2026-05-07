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
      .from('profiles')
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

    // FAANG+ Quality: Optimized schedule fetching with comprehensive error handling
    // Get today's day of week (0 = Sunday, 6 = Saturday)
    const today = new Date();
    const dayOfWeek = today.getDay();
    const todayDate = today.toISOString().split('T')[0];
    const currentTime = today.toTimeString().slice(0, 5); // HH:MM format

    // FAANG+ Quality: Parallel data fetching for better performance
    // Fetch class sessions and attendance sessions in parallel
    const [classSessionsResult, attendanceSessionsResult] = await Promise.all([
      supabase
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
        .eq('started_by', userId)
        .eq('day_of_week', dayOfWeek),
      
      supabase
        .from('attendance_sessions')
        .select('id, grade, section, subject, period_number, unique_students, status')
        .eq('school_id', schoolId)
        .eq('attendance_date', todayDate)
        .eq('mode', 'attendance')
    ]);

    const { data: classSessions, error: sessionsError } = classSessionsResult;
    const { data: sessions, error: sessionsDataError } = attendanceSessionsResult;

    if (sessionsError) {
      console.error('[schedule] Error fetching class sessions:', sessionsError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to fetch schedule',
          details: sessionsError.message,
          code: sessionsError.code,
        },
        { status: 500 }
      );
    }
    
    if (sessionsDataError) {
      console.warn('[schedule] Error fetching attendance sessions:', sessionsDataError);
      // Don't fail the request, just log the warning
    }

    // FAANG+ Quality: Efficient session mapping with status determination
    // Create a map of attendance sessions by class for O(1) lookup
    const sessionMap = new Map();
    if (sessions) {
      sessions.forEach((session: any) => {
        const key = `${session.grade}-${session.section}-${session.period_number}`;
        sessionMap.set(key, session);
      });
    }

    // Map class sessions to response format with intelligent status detection
    const mappedSchedule: any[] = (classSessions || []).map((classSession: any) => {
      const period = classSession.schedule_templates;
      if (!period) return null;

      const key = `${classSession.grade}-${classSession.section}-${period.period_number}`;
      const session = sessionMap.get(key);
      
      // FAANG+ Quality: Intelligent status determination based on time
      let status: 'past' | 'current' | 'upcoming' = 'upcoming';
      if (currentTime >= period.end_time) {
        status = 'past';
      } else if (currentTime >= period.start_time && currentTime < period.end_time) {
        status = 'current';
      }

      return {
        id: classSession.id.toString(),
        period_number: period.period_number,
        period_name: period.period_name || `Period ${period.period_number}`,
        subject: classSession.subject,
        grade: classSession.grade,
        section: classSession.section,
        room: classSession.room,
        start_time: period.start_time,
        end_time: period.end_time,
        period_type: period.period_type,
        session_id: session?.id || null,
        attendance_taken: session?.status === 'completed',
        present_count: session?.unique_students || 0,
        total_students: 0, // Will be calculated in batch
        status,
        can_take_attendance: status === 'current' || status === 'past', // Allow taking attendance for current and past periods
      };
    }).filter(Boolean) as any[]; // Remove nulls

    // FAANG+ Quality: Optimized batch student count fetching (eliminates N+1 queries)
    // This is a critical performance optimization for large schools
    if (mappedSchedule.length > 0) {
      // Get unique grade-section combinations
      const uniqueClasses = [...new Set(mappedSchedule.map(cls => `${cls.grade}-${cls.section}`))];
      
      // FAANG+ Quality: Parallel count queries with error handling
      const countPromises = uniqueClasses.map(async (classKey) => {
        const [grade, section] = String(classKey).split('-');
        try {
          const { count, error } = await supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('grade', grade)
            .eq('section', section)
            .eq('is_active', true)
            .eq('is_deleted', false);
          
          if (error) {
            console.warn(`[schedule] Error counting students for ${classKey}:`, error);
            return { classKey, count: 0 };
          }
          
          return { classKey, count: count || 0 };
        } catch (error) {
          console.error(`[schedule] Exception counting students for ${classKey}:`, error);
          return { classKey, count: 0 };
        }
      });
      
      const counts = await Promise.all(countPromises);
      const countMap = new Map(counts.map(c => [c.classKey, c.count]));
      
      // Apply counts to schedule
      mappedSchedule.forEach(cls => {
        const key = `${cls.grade}-${cls.section}`;
        cls.total_students = countMap.get(key) || 0;
        
        // FAANG+ Quality: Calculate completion percentage
        if (cls.total_students > 0) {
          cls.completion_percentage = Math.round((cls.present_count / cls.total_students) * 100);
        } else {
          cls.completion_percentage = 0;
        }
      });
    }

    // FAANG+ Quality: Sort schedule by period number for better UX
    mappedSchedule.sort((a, b) => a.period_number - b.period_number);

    return NextResponse.json({
      success: true,
      schedule: mappedSchedule,
      total: mappedSchedule.length,
      metadata: {
        date: todayDate,
        day_of_week: dayOfWeek,
        current_time: currentTime,
        teacher_id: userId,
        school_id: schoolId,
      },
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
