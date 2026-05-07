/**
 * API Route: Get Student Exit Context
 * Returns warnings and context before creating exit
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getStudentExitContext } from '@/lib/exits/student-context';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    
    if (authError || !session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get teacher info
    const { data: teacher, error: teacherError } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('id', session.user.id)
      .single();

    if (teacherError || !teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    // Get student ID from query
    const searchParams = request.nextUrl.searchParams;
    const studentIdStr = searchParams.get('studentId');

    if (!studentIdStr) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 });
    }

    const studentId = parseInt(studentIdStr);
    if (isNaN(studentId)) {
      return NextResponse.json({ error: 'Invalid student ID' }, { status: 400 });
    }

    // Get context
    const context = await getStudentExitContext(studentId, teacher.school_id);

    return NextResponse.json(context);
  } catch (error) {

    console.error('Error fetching student context:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
