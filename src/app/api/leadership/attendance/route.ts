import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAttendanceOverview } from '@/lib/queries/leadership-dashboard';

const ALLOWED_LEADERSHIP_ROLES = ['principal', 'assistant_principal', 'vice_principal'] as const;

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

    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    if (!ALLOWED_LEADERSHIP_ROLES.includes(userData.role as (typeof ALLOWED_LEADERSHIP_ROLES)[number])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || undefined;

    const data = await getAttendanceOverview(userData.school_id, date);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching attendance overview:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
