import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Mark a behavior record as "honorable" (positive). Real schema has no `is_honorable`
 * column; we map honorable → behavior_type = 'positive'.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('active_role, school_id')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (profileError || !profile || profile.active_role !== 'principal') {
      return NextResponse.json({ error: 'Only principals can mark honorable ratings' }, { status: 403 });
    }

    const body = await request.json();
    const { incident_id, is_honorable } = body as { incident_id?: string; is_honorable?: boolean };

    if (!incident_id) {
      return NextResponse.json({ error: 'incident_id is required' }, { status: 400 });
    }

    const { data: incident, error: updateError } = await supabase
      .from('behavior_records')
      .update({
        is_honorable: !!is_honorable,
        behavior_type: is_honorable ? 'positive' : 'negative',
        honorable_marked_by: is_honorable ? user.id : null,
        honorable_marked_at: is_honorable ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', incident_id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating honorable rating:', updateError);
      return NextResponse.json({ error: 'Failed to update honorable rating' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      incident,
      message: is_honorable ? 'Marked as honorable' : 'Honorable mark removed',
    });
  } catch (error) {
    console.error('Error in honorable rating API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');

    let query = supabase
      .from('behavior_records')
      .select(`
        *,
        students!behavior_records_student_id_fkey (
          id, full_name_en, full_name_ar, student_number,
          grades(name), sections(name)
        ),
        profiles!behavior_records_recorded_by_fkey (
          id, full_name_en, full_name_ar
        )
      `)
      .eq('school_id', profile.school_id)
      .eq('is_honorable', true)
      .order('occurred_at', { ascending: false });

    if (studentId) {
      query = query.eq('student_id', studentId);
    }

    const { data: incidents, error: queryError } = await query;

    if (queryError) {
      console.error('Error fetching honorable incidents:', queryError);
      return NextResponse.json({ error: 'Failed to fetch honorable incidents' }, { status: 500 });
    }

    return NextResponse.json({ incidents });
  } catch (error) {
    console.error('Error in honorable rating GET API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
