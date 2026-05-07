import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const body = await request.json();
  const { studentId, schoolId } = body;
  
  if (!studentId || !schoolId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  
  // Get student details
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('full_name_ar, full_name_en, grade, section')
    .eq('id', studentId)
    .eq('school_id', schoolId)
    .single();
  
  if (studentError || !student) {
    return NextResponse.json({ error: 'Student not found' }, { status: 404 });
  }
  
  // Get current teacher for this student (from active scan session)
  const { data: activeSession } = await supabase
    .from('attendance_sessions')
    .select('teacher_id, teachers(full_name_ar, full_name_en)')
    .eq('school_id', schoolId)
    .is('ended_at', null)
    .order('started_at', { ascending: false })
    .limit(1)
    .single();
  
  let teacherId = activeSession?.teacher_id;
  
  // Get absence officer user ID
  const { data: userData } = await supabase
    .from('profiles')
    .select('id, person_id')
    .eq('auth_user_id', user.id)
    .single();
  
  // Create incident queue entry
  const { data: queueEntry, error: queueError } = await supabase
    .from('incident_queue')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      teacher_id: teacherId,
      incident_type: 'office_request',
      reason: 'absence_officer_request',
      description: `Requested by absence officer to come to office`,
      severity_level: 'level_1',
      status: 'pending',
      requested_at: new Date().toISOString(),
    })
    .select()
    .single();
  
  if (queueError) {
    console.error('Queue error:', queueError);
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
  }
  
  // Create alert for teacher if teacher exists
  if (teacherId) {
    await supabase
      .from('alert_log')
      .insert({
        school_id: schoolId,
        alert_type: 'student_requested_to_office',
        severity: 'medium',
        title: `Student requested to office`,
        title_ar: `طلب طالب للمكتب`,
        message: `${student.full_name_en || student.full_name_ar} (Grade ${student.grade}-${student.section}) is requested to come to the absence officer's office`,
        message_ar: `${student.full_name_ar} (الصف ${student.grade}-${student.section}) مطلوب للحضور إلى مكتب ضابط الغياب`,
        student_id: studentId,
        teacher_id: teacherId,
        related_entity_type: 'incident_queue',
        related_entity_id: queueEntry.id,
        is_read: false,
        is_resolved: false,
      });
  }
  
  return NextResponse.json({ 
    success: true,
    queueEntry,
    message: 'Student requested to office successfully'
  });
}
