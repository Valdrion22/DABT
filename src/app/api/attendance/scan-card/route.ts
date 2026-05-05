/**
 * QR Attendance Scan API - Handles individual card scans
 * 
 * POST /api/attendance/scan-card
 * Body: { sessionId, rawPayload, scannedAt } or legacy { sessionId, studentId, scannedAt }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { resolveStudentFromCardQr } from '@/lib/scanner/qr-resolver';

type ResolvedScanStudent = {
  id: number;
  name?: string;
  nameAr?: string;
  grade?: string;
  section?: string;
  photoUrl?: string;
  studentNumber?: string;
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { ok: false, result: 'error', message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body = await request.json();
    const { sessionId, studentId, rawPayload, scannedAt } = body;

    if (!sessionId || (!studentId && !rawPayload)) {
      return NextResponse.json(
        { ok: false, result: 'invalid_qr', message: 'Missing required fields: sessionId and card payload' },
        { status: 400 }
      );
    }

    // 3. Get user's school_id
    const { data: userData } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', user.id)
      .single();

    if (!userData?.school_id) {
      return NextResponse.json(
        { ok: false, result: 'error', message: 'User school not found' },
        { status: 403 }
      );
    }

    // 4. Verify session belongs to this school
    const { data: session } = await supabase
      .from('scan_sessions')
      .select('school_id, status, grade, section')
      .eq('id', sessionId)
      .single();

    if (!session || session.school_id !== userData.school_id) {
      return NextResponse.json(
        { ok: false, result: 'error', message: 'Session not found or access denied' },
        { status: 403 }
      );
    }

    if (session.status !== 'active') {
      return NextResponse.json(
        { ok: false, result: 'error', message: 'Session is not active' },
        { status: 400 }
      );
    }

    let resolvedStudent: ResolvedScanStudent | null = null;

    if (rawPayload) {
      const resolution = await resolveStudentFromCardQr(String(rawPayload), userData.school_id);

      if (!resolution.ok || !resolution.student) {
        const result =
          resolution.result === 'student_inactive'
            ? 'card_inactive'
            : resolution.result === 'wrong_school'
            ? 'wrong_class'
            : resolution.result === 'student_not_found'
            ? 'card_not_found'
            : resolution.result === 'invalid_qr'
            ? 'invalid_qr'
            : 'error';

        return NextResponse.json({
          ok: false,
          result,
          message: resolution.message,
        });
      }

      resolvedStudent = resolution.student;
    } else {
      const parsedStudentId = parseInt(String(studentId), 10);
      if (Number.isNaN(parsedStudentId) || parsedStudentId <= 0) {
        return NextResponse.json(
          { ok: false, result: 'invalid_qr', message: 'Invalid student ID' },
          { status: 400 }
        );
      }

      const { data: studentRecord } = await supabase
        .from('students')
        .select('id, full_name_en, full_name_ar, grade, section, photo_url, student_id_number, is_active, is_deleted')
        .eq('id', parsedStudentId)
        .eq('school_id', userData.school_id)
        .maybeSingle();

      if (!studentRecord) {
        return NextResponse.json({ ok: false, result: 'card_not_found', message: 'Student not found' });
      }

      if (!(studentRecord as any).is_active || (studentRecord as any).is_deleted) {
        return NextResponse.json({ ok: false, result: 'card_inactive', message: 'Student is inactive' });
      }

      resolvedStudent = {
        id: (studentRecord as any).id,
        name: (studentRecord as any).full_name_en,
        nameAr: (studentRecord as any).full_name_ar,
        grade: (studentRecord as any).grade,
        section: (studentRecord as any).section,
        photoUrl: (studentRecord as any).photo_url || undefined,
        studentNumber: (studentRecord as any).student_id_number || undefined,
      };
    }

    if (!resolvedStudent) {
      return NextResponse.json(
        { ok: false, result: 'error', message: 'Could not resolve scanned student' },
        { status: 400 }
      );
    }

    if (
      resolvedStudent.grade &&
      resolvedStudent.section &&
      (resolvedStudent.grade !== session.grade || resolvedStudent.section !== session.section)
    ) {
      return NextResponse.json({
        ok: false,
        result: 'wrong_class',
        message: 'Student is not in this class',
        student: resolvedStudent,
      });
    }

    // 5. Check if student already scanned in this session
    const { data: existing } = await supabase
      .from('attendance_logs')
      .select('id')
      .eq('session_id', sessionId)
      .eq('student_id', resolvedStudent.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { 
          ok: false,
          result: 'duplicate',
          message: 'Student already scanned in this session',
          student: resolvedStudent,
        },
        { status: 200 }
      );
    }

    // 6. Insert attendance log
    const { data: attendanceLog, error: insertError } = await supabase
      .from('attendance_logs')
      .insert({
        school_id: userData.school_id,
        session_id: sessionId,
        student_id: resolvedStudent.id,
        status: 'present',
        scanned_at: scannedAt || new Date().toISOString(),
        scanned_by: user.id,
        scan_method: 'qr_code',
      })
      .select()
      .single();

    if (insertError) {
      console.error('[scan-card] Insert error:', insertError);
      return NextResponse.json(
        { ok: false, result: 'error', message: 'Failed to record attendance', details: insertError.message },
        { status: 500 }
      );
    }

    // 7. Update session counters (optional - non-blocking)
    // Note: RPC function may not exist yet, so we skip this for now
    // The scanner client will handle counter updates via batch-submit

    return NextResponse.json({
      ok: true,
      result: 'success',
      message: 'Attendance recorded successfully',
      student: resolvedStudent,
      record: {
        id: (attendanceLog as any).id,
        scannedAt: (attendanceLog as any).scanned_at,
        status: (attendanceLog as any).status,
      },
      data: attendanceLog,
    });

  } catch (error) {


    console.error('[scan-card] Unexpected error:', error);
    return NextResponse.json(
      { ok: false, result: 'error', message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
