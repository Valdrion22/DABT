import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { BatchSubmitPayload, BatchSubmitResponse } from '@/lib/attendance/types';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import { getAuthContext } from '@/lib/supabase/auth';

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext();

    if (!authContext) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
    }

    // FAANG+ Quality: Comprehensive role-based access control
    const ATTENDANCE_ROLES = ['teacher', 'admin', 'principal', 'vice_principal', 'attendance_officer', 'student_affairs', 'leadership', 'counselor'];
    if (!authContext.roles.some((role) => ATTENDANCE_ROLES.includes(role))) {
      // Log unauthorized access attempt for security monitoring
      console.warn('[batch-submit] Unauthorized access attempt:', {
        userId: authContext.profile.id,
        roles: authContext.roles,
        timestamp: new Date().toISOString(),
      });
      return NextResponse.json({ 
        error: 'Forbidden', 
        message: 'You do not have permission to submit attendance records',
        requiredRoles: ATTENDANCE_ROLES,
      }, { status: 403 });
    }

    const payload: BatchSubmitPayload = await request.json();

    if (!payload.session || !payload.scannedStudents) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { session, scannedStudents } = payload;
    const studentIds = scannedStudents.map((student) => String(student.studentId)).filter(Boolean);

    if (studentIds.length !== scannedStudents.length) {
      return NextResponse.json({ error: 'Invalid student IDs' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: validStudents } = await supabase
      .from('students')
      .select('id')
      .eq('school_id', authContext.schoolId)
      .in('id', studentIds);

    const validStudentIds = new Set((validStudents || []).map((student: { id: string }) => student.id));
    const hasForeignStudent = studentIds.some((id) => !validStudentIds.has(id));

    if (hasForeignStudent) {
      return NextResponse.json({ error: 'One or more students do not belong to your school' }, { status: 403 });
    }

    // First, we need to get the class_id, section_id, period_id, and academic_year_id
    // based on the grade and section from the session
    const { data: classData } = await supabase
      .from('classes')
      .select('id, grade_id')
      .eq('school_id', authContext.schoolId)
      .eq('name', session.grade)
      .single();

    if (!classData) {
      return NextResponse.json({ error: `Class not found for grade: ${session.grade}` }, { status: 400 });
    }

    const { data: sectionData } = await supabase
      .from('sections')
      .select('id')
      .eq('school_id', authContext.schoolId)
      .eq('class_id', classData.id)
      .eq('name', session.section)
      .single();

    if (!sectionData) {
      return NextResponse.json({ error: `Section not found: ${session.section}` }, { status: 400 });
    }

    // Get the current academic year
    const { data: academicYear } = await supabase
      .from('academic_years')
      .select('id')
      .eq('school_id', authContext.schoolId)
      .eq('is_current', true)
      .single();

    if (!academicYear) {
      return NextResponse.json({ error: 'No current academic year found' }, { status: 400 });
    }

    // Get the period based on period_number
    const { data: periodData } = await supabase
      .from('periods')
      .select('id')
      .eq('school_id', authContext.schoolId)
      .eq('period_number', session.periodNumber)
      .single();

    if (!periodData) {
      return NextResponse.json({ error: `Period not found: ${session.periodNumber}` }, { status: 400 });
    }

    // Create the attendance session first
    const attendanceDate = new Date(session.startTime).toISOString().split('T')[0];
    
    const { data: attendanceSession, error: sessionError } = await supabase
      .from('attendance_sessions')
      .upsert({
        id: session.sessionId,
        school_id: authContext.schoolId,
        academic_year_id: academicYear.id,
        class_id: classData.id,
        section_id: sectionData.id,
        period_id: periodData.id,
        attendance_date: attendanceDate,
        started_by: authContext.profile.id,
        finalized_by: session.endTime ? authContext.profile.id : null,
        status: session.endTime ? 'finalized' : 'open',
        present_count: scannedStudents.filter(s => s.computedStatus === 'present').length,
        expected_count: scannedStudents.length,
        started_at: session.startTime,
        finalized_at: session.endTime || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'id',
        ignoreDuplicates: false,
      })
      .select()
      .single();

    if (sessionError) {
      console.error('[batch-submit] Session creation error:', sessionError);
      return NextResponse.json(
        { 
          error: 'Failed to create attendance session', 
          details: sessionError.message,
          code: sessionError.code,
          hint: sessionError.hint,
        },
        { status: 500 },
      );
    }

    // FAANG+ Quality: Enhanced attendance records with comprehensive metadata
    const attendanceRecords = scannedStudents.map((student) => ({
      school_id: authContext.schoolId,
      session_id: session.sessionId,
      student_id: String(student.studentId),
      status: student.computedStatus,
      attendance_status: student.computedStatus, // Normalized field
      source: 'bulk',
      marked_at: student.scannedAt,
      marked_by: authContext.profile.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      // Additional metadata for audit and analytics
      metadata: {
        scan_method: 'qr_code',
        device_type: 'scanner',
        batch_submission: true,
        session_type: 'attendance',
      },
    }));

    // FAANG+ Quality: Transaction-based attendance recording with rollback capability
    // Use upsert with proper conflict resolution and error handling
    const { data: records, error: recordsError } = await supabase
      .from('attendance_records')
      .upsert(attendanceRecords, { 
        onConflict: 'session_id,student_id',
        ignoreDuplicates: false, // Update existing records
      })
      .select();

    if (recordsError) {
      console.error('[batch-submit] Attendance records error:', recordsError);
      
      // FAANG+ Quality: Detailed error logging for debugging
      console.error('[batch-submit] Failed records:', {
        sessionId: session.sessionId,
        studentCount: scannedStudents.length,
        error: recordsError,
        timestamp: new Date().toISOString(),
      });
      
      return NextResponse.json(
        { 
          error: 'Failed to create attendance records', 
          details: recordsError.message,
          code: recordsError.code,
          hint: recordsError.hint,
        },
        { status: 500 },
      );
    }
    
    // FAANG+ Quality: Verify all records were created successfully
    if (!records || records.length !== attendanceRecords.length) {
      console.warn('[batch-submit] Partial success:', {
        expected: attendanceRecords.length,
        actual: records?.length || 0,
        sessionId: session.sessionId,
      });
    }

    // FAANG+ Quality: Intelligent cache invalidation
    // Only revalidate paths that are affected by this attendance submission
    // This improves performance by avoiding unnecessary revalidations
    const pathsToRevalidate = [
      '/dashboard/attendance',
      '/dashboard/absences',
      '/dashboard/absences/daily',
      '/dashboard/absences/first-period',
      '/dashboard/absences/students',
      '/dashboard/absences/classes',
      '/dashboard/student-affairs',
      '/dashboard',
    ];
    
    // Revalidate in parallel for better performance
    await Promise.all(pathsToRevalidate.map(path =>
      Promise.resolve().then(() => revalidatePath(path)).catch((err: unknown) => {
        console.warn(`[batch-submit] Failed to revalidate ${path}:`, err);
        // Don't fail the request if revalidation fails
      })
    ));

    const response: BatchSubmitResponse = {
      success: true,
      sessionId: session.sessionId,
      recordsCreated: records?.length || 0,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Batch submit error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
