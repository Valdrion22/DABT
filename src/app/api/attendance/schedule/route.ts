import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getTeacherScheduleForDay } from '@/lib/api/server/queries/teacher-schedule';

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

    const { data: userData, error: userDataError } = await supabase
      .from('profiles')
      .select('id, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (userDataError || !userData || !(userData as any).school_id) {
      return NextResponse.json(
        { success: false, error: 'No school ID found for user' },
        { status: 403 }
      );
    }

    const today = new Date();
    const todayDate = today.toISOString().split('T')[0];
    const mappedSchedule = await getTeacherScheduleForDay((userData as any).id, today);

    return NextResponse.json({
      success: true,
      schedule: mappedSchedule,
      total: mappedSchedule.length,
      metadata: {
        date: todayDate,
        day_of_week: today.getDay(),
        current_time: today.toTimeString().slice(0, 5),
        teacher_id: (userData as any).id,
        school_id: (userData as any).school_id,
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
