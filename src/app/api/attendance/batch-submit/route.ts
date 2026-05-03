import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { BatchSubmitPayload, BatchSubmitResponse } from '@/lib/attendance/types';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Auth check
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
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData?.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!['teacher', 'admin', 'principal', 'vice_principal', 'attendance_officer'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const payload: BatchSubmitPayload = await request.json();

    // Validate payload
    if (!payload.session || !payload.scannedStudents) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { session, scannedStudents } = payload;
    const isLeadership = ['admin', 'principal', 'vice_principal', 'attendance_officer'].includes(userData.role);
    const effectiveTeacherId = isLeadership ? (session.teacherId || user.id) : user.id;

    // Validate all scanned students belong to actor's school.
    const studentIds = scannedStudents.map((student) => parseInt(student.studentId, 10)).filter((id) => !Number.isNaN(id));
    if (studentIds.length !== scannedStudents.length) {
      return NextResponse.json({ error: 'Invalid student IDs' }, { status: 400 });
    }

    const { data: validStudents } = await supabase
      .from('students')
      .select('id')
      .eq('school_id', userData.school_id)
      .in('id', studentIds);

    const validStudentIds = new Set((validStudents || []).map((s: any) => s.id));
    const hasForeignStudent = studentIds.some((id) => !validStudentIds.has(id));
    if (hasForeignStudent) {
      return NextResponse.json({ error: 'One or more students do not belong to your school' }, { status: 403 });
    }

    // 1. Create or update scan_session
    const { data: scanSession, error: sessionError } = await supabase
      .from('scan_sessions')
      .upsert(
        {
          id: session.sessionId,
          school_id: userData.school_id,
          teacher_id: effectiveTeacherId,
          grade: session.grade,
          section: session.section,
          period_number: session.periodNumber,
          subject: session.subject,
          room: session.room,
          started_at: session.startTime,
          ended_at: session.endTime,
          status: session.endTime ? 'completed' : 'active',
          mode: 'attendance',
          total_scans: scannedStudents.length,
          unique_students: scannedStudents.length,
          session_date: new Date(session.startTime).toISOString().split('T')[0],
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (sessionError) {
      console.error('Session creation error:', sessionError);
      return NextResponse.json(
        { error: 'Failed to create session', details: sessionError.message },
        { status: 500 }
      );
    }

    // 2. Batch insert attendance_logs
    const sessionDate = new Date(session.startTime).toISOString().split('T')[0];
    const attendanceLogs = scannedStudents.map((student) => ({
      school_id: userData.school_id,
      session_id: session.sessionId,
      student_id: parseInt(student.studentId),
      status: student.computedStatus,
      scanned_at: student.scannedAt,
      scanned_by: effectiveTeacherId,
      is_late: student.computedStatus === 'late',
      scan_method: 'qr_code',
      // New schema fields
      attendance_status: student.computedStatus === 'late' ? 'present' : 
                        student.computedStatus === 'present' ? 'present' : 'unexcused_absent',
      review_status: 'normal',
      context_type: 'normal_attendance',
      date: sessionDate,
      period_number: session.periodNumber,
      marked_by_user_id: effectiveTeacherId
    }));

    const { data: logs, error: logsError } = await supabase
      .from('attendance_logs')
      .insert(attendanceLogs)
      .select();

    if (logsError) {
      console.error('Attendance logs error:', logsError);
      return NextResponse.json(
        { error: 'Failed to create attendance logs', details: logsError.message },
        { status: 500 }
      );
    }

    revalidatePath('/dashboard/attendance');
    revalidatePath('/dashboard/absences');
    revalidatePath('/dashboard/absences/daily');
    revalidatePath('/dashboard/absences/first-period');
    revalidatePath('/dashboard/absences/students');
    revalidatePath('/dashboard/absences/classes');
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/attendance');
    revalidatePath('/dashboard/student-affairs');
    revalidatePath('/dashboard');

    const response: BatchSubmitResponse = {
      success: true,
      sessionId: session.sessionId,
      recordsCreated: logs?.length || 0,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Batch submit error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
