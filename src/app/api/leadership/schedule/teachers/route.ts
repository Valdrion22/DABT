import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import {
  getTeacherScheduleForDate,
  getMultipleTeacherSchedules,
  createTeacherScheduleOverride,
} from '@/db/queries/schedule-management.queries';

const ALLOWED_SCHEDULE_ROLES = ['principal', 'vice_principal'] as const;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    if (!ALLOWED_SCHEDULE_ROLES.includes(userData.role as (typeof ALLOWED_SCHEDULE_ROLES)[number])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const teacherIds = searchParams.get('teacher_ids')?.split(',') || [];
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const dayOfWeek = parseInt(searchParams.get('day_of_week') || String(new Date().getDay()));

    if (teacherIds.length === 0) {
      return NextResponse.json({ error: 'Teacher IDs required' }, { status: 400 });
    }

    if (teacherIds.length === 1) {
      const schedule = await getTeacherScheduleForDate(supabase, {
        teacherId: teacherIds[0],
        date,
        dayOfWeek,
      });
      return NextResponse.json({ teacher_id: teacherIds[0], periods: schedule });
    }

    const schedules = await getMultipleTeacherSchedules(supabase, {
      teacherIds,
      date,
      dayOfWeek,
    });
    return NextResponse.json(schedules);
  } catch (error) {
    console.error('Error fetching teacher schedules:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    if (!ALLOWED_SCHEDULE_ROLES.includes(userData.role as (typeof ALLOWED_SCHEDULE_ROLES)[number])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();

    const data = await createTeacherScheduleOverride(supabase, {
      schoolId: userData.school_id,
      userId: user.id,
      override: body,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error creating teacher schedule override:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
