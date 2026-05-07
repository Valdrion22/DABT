import { NextRequest, NextResponse } from 'next/server';
import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || userData.role !== 'attendance_officer') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const body = await request.json();
    const { classId, date } = body;
    
    if (!classId || !date) {
      return NextResponse.json({ error: 'Class ID and date required' }, { status: 400 });
    }
    
    // Get class details (grade/section)
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('grade, section')
      .eq('id', classId)
      .eq('school_id', schoolId)
      .single();
    
    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 });
    }
    
    // Mark only students in the provided class (by grade/section)
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('id')
      .eq('school_id', schoolId)
      .eq('grade', String(classData.grade))
      .eq('section', classData.section)
      .eq('is_active', true);
    
    if (studentsError) {
      return NextResponse.json({ error: studentsError.message }, { status: 400 });
    }
    
    if (!students || students.length === 0) {
      return NextResponse.json({ error: 'No students found' }, { status: 404 });
    }
    
    // Create or update attendance_daily_summary for each student
    const summaries = students.map(student => ({
      school_id: schoolId,
      student_id: student.id,
      date,
      computed_status: 'absent',
      total_periods: 0,
      present_periods: 0,
      absent_periods: 0,
      late_count_today: 0,
      absent_count_today: 1,
      excused_count_today: 0,
      present_count_today: 0,
    }));
    
    const { error: upsertError } = await (supabase
      .from('attendance_daily_summary')
      .upsert(summaries as any, {
        onConflict: 'school_id,student_id,date',
        ignoreDuplicates: false,
      }) as any);
    
    if (upsertError) {
      return NextResponse.json({ error: upsertError.message }, { status: 400 });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: `Marked ${students.length} students as absent` 
    });
  } catch (error) {

    console.error('Mark all absent API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
