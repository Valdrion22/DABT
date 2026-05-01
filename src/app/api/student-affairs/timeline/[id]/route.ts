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

  if (!userData) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const studentId = parseInt(params.id);
  const { searchParams } = new URL(request.url);
  const eventType = searchParams.get('event_type');
  const startDate = searchParams.get('start_date');
  const endDate = searchParams.get('end_date');
  const limit = parseInt(searchParams.get('limit') || '50');

  // TODO: student_timeline table doesn't exist - need to implement or use audit_trail
  // let query = supabase
  //   .from('student_timeline')
  //   .select('*')
  //   .eq('student_id', studentId)
  //   .eq('school_id', userData.school_id)
  //   .order('event_timestamp', { ascending: false })
  //   .limit(limit);

  // if (eventType) {
  //   query = query.eq('event_type', eventType);
  // }

  // if (startDate) {
  //   query = query.gte('event_timestamp', startDate);
  // }

  // if (endDate) {
  //   query = query.lte('event_timestamp', endDate);
  // }

  // const { data, error } = await query;

  // if (error) {
  //   console.error('Error fetching student timeline:', error);
  //   return NextResponse.json({ error: error.message }, { status: 500 });
  // }

  return NextResponse.json({ data: [] });
}
