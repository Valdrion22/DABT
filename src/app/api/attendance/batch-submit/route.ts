import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { BatchSubmitPayload, BatchSubmitResponse } from '@/lib/attendance/types';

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

    const payload: BatchSubmitPayload = await request.json();

    // Validate payload
    if (!payload.session || !payload.scannedStudents) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { session, scannedStudents } = payload;

    // 1. Create or update scan_session
    const { data: scanSession, error: sessionError } = await supabase
      .from('scan_sessions')
      .upsert(
        {
          id: session.sessionId,
          school_id: session.schoolId,
          teacher_id: session.teacherId,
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
    const attendanceLogs = scannedStudents.map((student) => ({
      school_id: session.schoolId,
      session_id: session.sessionId,
      student_id: parseInt(student.studentId),
      status: student.computedStatus,
      scanned_at: student.scannedAt,
      scanned_by: session.teacherId,
      is_late: student.computedStatus === 'late',
      scan_method: 'qr_code',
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
    revalidatePath('/dashboard/principal');
    revalidatePath('/dashboard/principal/attendance');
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
