import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSchoolDayOverride } from '@/lib/queries/schedule-management';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { date, day_type, custom_end_time, template_id, reason, notes } = body;

    if (!date || !day_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const override = await createSchoolDayOverride(userData.school_id, user.id, {
      date,
      day_type,
      custom_end_time,
      template_id,
      reason,
      notes,
    });

    return NextResponse.json(override);
  } catch (error) {

    console.error('Error creating schedule override:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start_date') || new Date().toISOString().split('T')[0];
    const endDate = searchParams.get('end_date') || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const { data: overrides } = await supabase
      .from('school_day_overrides')
      .select('*')
      .eq('school_id', userData.school_id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date');

    return NextResponse.json({ overrides: overrides || [] });
  } catch (error) {

    console.error('Error fetching schedule overrides:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
