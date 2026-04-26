import { NextRequest, NextResponse } from 'next/server';
import { createClient, getUserSchoolId } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { classId, date } = body;
    
    if (!classId || !date) {
      return NextResponse.json({ error: 'Class ID and date required' }, { status: 400 });
    }
    
    // Get all students in this class
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('id, person_id')
      .eq('class_id', classId)
      .eq('school_id', Number(schoolId))
      .eq('is_active', true);
    
    if (studentsError) {
      return NextResponse.json({ error: studentsError.message }, { status: 400 });
    }
    
    if (!students || students.length === 0) {
      return NextResponse.json({ error: 'No students found' }, { status: 404 });
    }
    
    // Create or update daily_attendance_summary for each student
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
    
    const { error: upsertError } = await supabase
      .from('daily_attendance_summary')
      .upsert(summaries, {
        onConflict: 'school_id,student_id,date',
        ignoreDuplicates: false,
      });
    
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
