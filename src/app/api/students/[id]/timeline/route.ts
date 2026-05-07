/**
 * Student Timeline API
 * Unified event stream for student activity
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const studentId = parseInt(params.id, 10);
    if (Number.isNaN(studentId)) {
      return NextResponse.json({ error: 'Invalid student ID' }, { status: 400 });
    }

    // Get query params
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10), 1), 200);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10), 0);
    const eventTypes = searchParams.get('types')?.split(',') || null;
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    // Verify user has access to this student
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', studentId)
      .single();

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || userData.school_id !== student.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Build query
    let query = supabase
      .from('student_events')
      .select('*', { count: 'exact' })
      .eq('student_id', studentId)
      .eq('school_id', userData.school_id)
      .order('event_timestamp', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (eventTypes && eventTypes.length > 0) {
      query = query.in('event_type', eventTypes);
    }

    if (startDate) {
      query = query.gte('event_timestamp', startDate);
    }

    if (endDate) {
      query = query.lte('event_timestamp', endDate);
    }

    const { data: events, error, count } = await query;

    if (error) {
      console.error('Timeline query error:', error);
      return NextResponse.json({ error: 'Failed to fetch timeline' }, { status: 500 });
    }

    // Get event counts
    const { data: counts } = await supabase.rpc('get_student_event_counts', {
      p_student_id: studentId,
      p_start_date: startDate ?? undefined,
      p_end_date: endDate ?? undefined,
    });

    return NextResponse.json({
      events: events || [],
      total: count || 0,
      limit,
      offset,
      counts: counts || [],
    });
  } catch (error) {

    console.error('Timeline API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
