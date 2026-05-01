import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

  if (!userData || !['student_affairs', 'principal', 'admin'].includes(userData.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const studentId = parseInt(params.id);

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

  // Fetch timeline (simplified - combine multiple sources)
  const { data: attendanceLogs } = await supabase
    .from('attendance_logs')
    .select('id, scanned_at, status')
    .eq('student_id', studentId)
    .order('scanned_at', { ascending: false })
    .limit(20);

  const { data: exitRequests } = await (supabase
    .from('exit_requests')
    .select('id, requested_at, status, destination_id')
    .eq('student_id', studentId)
    .order('requested_at', { ascending: false })
    .limit(20) as any);

  const { data: behaviorIncidents } = await (supabase
    .from('behavior_incidents')
    .select('id, created_at, type, severity_level')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(20) as any);

  // Combine timeline
  const timeline = [
    ...(attendanceLogs || []).map((log: any) => ({
      id: `attendance-${log.id}`,
      event_type: 'attendance',
      timestamp: log.scanned_at,
      data: log,
    })),
    ...(exitRequests || []).map((exit: any) => ({
      id: `exit-${exit.id}`,
      event_type: 'exit',
      timestamp: exit.requested_at,
      data: exit,
    })),
    ...(behaviorIncidents || []).map((incident: any) => ({
      id: `behavior-${incident.id}`,
      event_type: 'behavior',
      timestamp: incident.created_at,
      data: incident,
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return NextResponse.json({
    student,
    health_cards: healthCards || [],
    timeline,
  });
}
