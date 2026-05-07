import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import {
  getSchoolDayOverrides,
  createSchoolDayOverride,
  updateSchoolDayOverride,
  deleteSchoolDayOverride,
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
    const startDate = searchParams.get('start_date') || new Date().toISOString().split('T')[0];
    const endDate = searchParams.get('end_date') || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const data = await getSchoolDayOverrides(supabase, {
      schoolId: userData.school_id,
      startDate,
      endDate,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching school day overrides:', error);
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

    const data = await createSchoolDayOverride(supabase, {
      schoolId: userData.school_id,
      userId: user.id,
      override: body,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error creating school day override:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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
    const { id, ...updates } = body;
    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'Override ID required' }, { status: 400 });
    }

    const data = await updateSchoolDayOverride(supabase, {
      overrideId: id,
      userId: user.id,
      updates,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating school day override:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Override ID required' }, { status: 400 });
    }

    await deleteSchoolDayOverride(supabase, {
      overrideId: id,
      userId: user.id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting school day override:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
