import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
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

  if (!userData || !['student_affairs', 'principal', 'admin'].includes(userData.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const studentId = parseInt(params.id, 10);
  if (Number.isNaN(studentId)) {
    return NextResponse.json({ error: 'Invalid student ID' }, { status: 400 });
  }

  const searchParams = request.nextUrl.searchParams;
  const range = searchParams.get('range');
  const rangeToDays: Record<string, number> = {
    '7d': 7,
    '30d': 30,
  };
  const days = range ? rangeToDays[range] : undefined;
  const rangeStartIso = days
    ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
    : null;

  // Fetch student
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .eq('school_id', userData.school_id)
    .single();

  if (studentError || !student) {
    return NextResponse.json({ error: 'Student not found' }, { status: 404 });
  }

  // Fetch health cards
  const { data: healthCards } = await supabase
    .from('health_cards')
    .select('*')
    .eq('student_id', studentId)
    .eq('is_active', true);

  // Unified timeline source
  let timelineQuery = supabase
    .from('student_events')
    .select('id, event_type, event_timestamp, metadata')
    .eq('student_id', studentId)
    .eq('school_id', userData.school_id)
    .order('event_timestamp', { ascending: false })
    .limit(120);

  if (rangeStartIso) {
    timelineQuery = timelineQuery.gte('event_timestamp', rangeStartIso);
  }

  const { data: eventRows } = await timelineQuery;

  const timeline = (eventRows || []).map((event: any) => ({
    id: event.id,
    // Keep UI-compatible event naming.
    event_type: event.event_type === 'admin_referral' ? 'referral' : event.event_type,
    timestamp: event.event_timestamp,
    data: event.metadata || {},
  }));

  return NextResponse.json({
    student,
    health_cards: healthCards || [],
    timeline,
  });
}
