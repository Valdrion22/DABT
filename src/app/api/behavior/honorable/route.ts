import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Mark behavior incident as honorable (principal only)
 * POST /api/behavior/honorable
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is principal
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (userError || !userData || userData.role !== 'principal') {
      return NextResponse.json({ error: 'Only principals can mark honorable ratings' }, { status: 403 });
    }

    const body = await request.json();
    const { incident_id, is_honorable, honorable_notes } = body;

    if (!incident_id) {
      return NextResponse.json({ error: 'incident_id is required' }, { status: 400 });
    }

    // Update behavior incident
    const { data: incident, error: updateError } = await supabase
      .from('behavior_records')
      .update({
        is_honorable,
        honorable_notes,
        honorable_marked_by: user.id,
        honorable_marked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', incident_id)
      .eq('school_id', userData.school_id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating honorable rating:', updateError);
      return NextResponse.json({ error: 'Failed to update honorable rating' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      incident,
      message: is_honorable ? 'Marked as honorable' : 'Honorable mark removed'
    });
  } catch (error) {

    console.error('Error in honorable rating API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Get honorable behavior incidents
 * GET /api/behavior/honorable?student_id=123
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's school
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');

    let query = supabase
      .from('behavior_records')
      .select(`
        *,
        students!behavior_incidents_student_id_fkey (
          id,
          full_name_en,
          full_name_ar,
          student_id_number,
          grade,
          section
        ),
        users!behavior_incidents_created_by_fkey (
          id,
          full_name_en,
          full_name_ar
        )
      `)
      .eq('school_id', userData.school_id)
      .eq('is_honorable', true)
      .order('honorable_marked_at', { ascending: false });

    if (studentId) {
      query = query.eq('student_id', parseInt(studentId));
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
