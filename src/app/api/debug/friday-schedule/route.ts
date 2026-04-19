import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Debug endpoint to check Friday schedule
 * Visit: http://localhost:3000/api/debug/friday-schedule
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const teacherId = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'; // Mohammed Al-Balushi
    const schoolId = '550e8400-e29b-41d4-a716-446655440000';

    // Get current date info
    const now = new Date();
    const dayOfWeek = now.getDay();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Get teacher info
    const { data: teacher } = await supabase
      .from('teachers')
      .select('*')
      .eq('id', teacherId)
      .single();

    // Get all class sessions by day
    const { data: allSessions } = await supabase
      .from('class_sessions')
      .select('day_of_week')
      .eq('teacher_id', teacherId)
      .eq('is_active', true);

    const sessionsByDay: Record<string, number> = {};
    allSessions?.forEach((session: any) => {
      const day = dayNames[session.day_of_week];
      sessionsByDay[day] = (sessionsByDay[day] || 0) + 1;
    });

    // Get Friday classes with full details
    const { data: fridayClasses, error: fridayError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        period_id,
        schedule_templates!inner (
          id,
          period_number,
          period_name,
          start_time,
          end_time
        )
      `)
      .eq('teacher_id', teacherId)
      .eq('day_of_week', 5)
      .eq('is_active', true)
      .order('schedule_templates(period_number)', { ascending: true });

    // Type-safe teacher data extraction
    type TeacherData = {
      id: number;
      full_name_en: string;
      full_name_ar: string;
      user_id: string;
      school_id: string;
    };

    return NextResponse.json({
      success: true,
      debug: {
        currentDate: now.toISOString(),
        currentDay: dayNames[dayOfWeek],
        dayOfWeek: dayOfWeek,
        isFriday: dayOfWeek === 5,
      },
      teacher: !teacher ? null : {
        id: (teacher as TeacherData).id,
        name: (teacher as TeacherData).full_name_en,
        nameAr: (teacher as TeacherData).full_name_ar,
        userId: (teacher as TeacherData).user_id,
        schoolId: (teacher as TeacherData).school_id,
      },
      classesByDay: sessionsByDay,
      fridayClasses: {
        count: fridayClasses?.length || 0,
        error: fridayError?.message || null,
        classes: fridayClasses?.map((cls: any) => ({
          period: cls.schedule_templates.period_number,
          time: `${cls.schedule_templates.start_time} - ${cls.schedule_templates.end_time}`,
          subject: cls.subject,
          grade: `${cls.grade}${cls.section}`,
          room: cls.room,
        })) || [],
      },
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}
