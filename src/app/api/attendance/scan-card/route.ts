/**
 * POST /api/attendance/scan-card
 * Process QR card scan for attendance
 * 
 * Canonical QR format: DABT:CARD:{card_id}
 * Single-scan mode only
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface ScanCardRequest {
  rawPayload: string;
  sessionId: string;
  teacherId?: string;
}

interface ScanCardResponse {
  ok: boolean;
  result: 'success' | 'duplicate' | 'invalid_qr' | 'card_not_found' | 'card_inactive' | 'card_expired' | 'wrong_class' | 'wrong_school' | 'error';
  message: string;
  student?: {
    id: number;
    name: string;
    nameAr: string;
    grade: string;
    section: string;
  };
  record?: {
    id: string;
    scannedAt: string;
  };
}

export async function POST(request: NextRequest): Promise<NextResponse<ScanCardResponse>> {
  try {
    const supabase = await createClient();
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({
        ok: false,
        result: 'error',
        message: 'Unauthorized'
      }, { status: 401 });
    }

    // Get user data
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({
        ok: false,
        result: 'error',
        message: 'User data not found'
      }, { status: 403 });
    }

    const schoolId = userData.school_id;

    // Parse request
    const body: ScanCardRequest = await request.json();
    const { rawPayload, sessionId, teacherId } = body;

    if (!rawPayload || !sessionId) {
      return NextResponse.json({
        ok: false,
        result: 'error',
        message: 'Missing required fields'
      }, { status: 400 });
    }

    // ─── 1. Parse QR Payload ────────────────────────────────────────────────

    const normalized = rawPayload.trim();
    
    // Expected format: DABT:CARD:{card_id}
    if (!normalized.startsWith('DABT:CARD:')) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId: null,
        rawPayload: normalized,
        result: 'invalid_qr',
        message: 'QR format not recognized. Expected: DABT:CARD:{id}'
      });

      return NextResponse.json({
        ok: false,
        result: 'invalid_qr',
        message: 'Invalid QR code format'
      });
    }

    const cardId = normalized.replace('DABT:CARD:', '');
    
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(cardId)) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId: null,
        rawPayload: normalized,
        result: 'invalid_qr',
        message: 'Invalid card ID format'
      });

      return NextResponse.json({
        ok: false,
        result: 'invalid_qr',
        message: 'Invalid card ID'
      });
    }

    // ─── 2. Fetch Card ──────────────────────────────────────────────────────

    const { data: card, error: cardError } = await supabase
      .from('student_cards')
      .select(`
        id,
        student_id,
        status,
        expires_at,
        students!inner (
          id,
          full_name_en,
          full_name_ar,
          grade,
          section,
          school_id,
          is_active,
          is_deleted
        )
      `)
      .eq('id', cardId)
      .single();

    if (cardError || !card) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'card_not_found',
        message: 'Card not found in database'
      });

      return NextResponse.json({
        ok: false,
        result: 'card_not_found',
        message: 'Card not found'
      });
    }

    const student = (card as any).students;

    // ─── 3. Validate Card ───────────────────────────────────────────────────

    // Check school
    if (student.school_id !== schoolId) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'wrong_school',
        message: 'Card belongs to different school'
      });

      return NextResponse.json({
        ok: false,
        result: 'wrong_school',
        message: 'This card belongs to a different school'
      });
    }

    // Check card status
    if (card.status !== 'active') {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'card_inactive',
        message: `Card status: ${card.status}`
      });

      return NextResponse.json({
        ok: false,
        result: 'card_inactive',
        message: `Card is ${card.status}. Please contact Student Affairs.`
      });
    }

    // Check expiration
    if (card.expires_at && new Date(card.expires_at) < new Date()) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'card_expired',
        message: 'Card expired'
      });

      return NextResponse.json({
        ok: false,
        result: 'card_expired',
        message: 'Card has expired'
      });
    }

    // Check student active
    if (!student.is_active || student.is_deleted) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'card_inactive',
        message: 'Student is not active'
      });

      return NextResponse.json({
        ok: false,
        result: 'card_inactive',
        message: 'Student is not active'
      });
    }

    // ─── 4. Validate Session ────────────────────────────────────────────────

    const { data: session, error: sessionError } = await supabase
      .from('scan_sessions')
      .select('id, school_id, grade, section, status')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'error',
        message: 'Session not found'
      });

      return NextResponse.json({
        ok: false,
        result: 'error',
        message: 'Session not found'
      }, { status: 404 });
    }

    if (session.school_id !== schoolId) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'error',
        message: 'Session belongs to different school'
      });

      return NextResponse.json({
        ok: false,
        result: 'error',
        message: 'Invalid session'
      }, { status: 403 });
    }

    // Check class match
    if (session.grade && session.section) {
      if (student.grade !== session.grade || student.section !== session.section) {
        await logScan(supabase, {
          schoolId,
          sessionId,
          teacherId: teacherId || user.id,
          cardId,
          rawPayload: normalized,
          result: 'wrong_class',
          message: `Student is ${student.grade}-${student.section}, session is ${session.grade}-${session.section}`
        });

        return NextResponse.json({
          ok: false,
          result: 'wrong_class',
          message: 'This student is not in this class'
        });
      }
    }

    // ─── 5. Check Duplicate ─────────────────────────────────────────────────

    const { data: existingRecord } = await supabase
      .from('attendance_logs')
      .select('id, scanned_at')
      .eq('session_id', sessionId)
      .eq('student_id', student.id)
      .single();

    if (existingRecord) {
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'duplicate',
        message: 'Attendance already recorded'
      });

      return NextResponse.json({
        ok: false,
        result: 'duplicate',
        message: 'Attendance already recorded for this student',
        student: {
          id: student.id,
          name: student.full_name_en || student.full_name_ar,
          nameAr: student.full_name_ar,
          grade: student.grade,
          section: student.section
        },
        record: {
          id: existingRecord.id,
          scannedAt: existingRecord.scanned_at
        }
      });
    }

    // ─── 6. Create Attendance Record ────────────────────────────────────────

    const now = new Date().toISOString();

    const { data: attendanceRecord, error: recordError } = await supabase
      .from('attendance_logs')
      .insert({
        school_id: schoolId,
        session_id: sessionId,
        student_id: student.id,
        card_id: cardId,
        status: 'present',
        scanned_at: now,
        scanned_by: teacherId || user.id,
        scanner_location: 'Attendance Scanner',
        scan_method: 'qr_scan',
        is_late: false,
        original_status: 'present',
        current_status: 'present',
        marked_by_user_id: teacherId || user.id
      })
      .select('id, scanned_at')
      .single();

    if (recordError) {
      console.error('Failed to create attendance record:', recordError);
      
      await logScan(supabase, {
        schoolId,
        sessionId,
        teacherId: teacherId || user.id,
        cardId,
        rawPayload: normalized,
        result: 'error',
        message: `Database error: ${recordError.message}`
      });

      return NextResponse.json({
        ok: false,
        result: 'error',
        message: 'Failed to record attendance'
      }, { status: 500 });
    }

    // ─── 7. Update Student Last Scan ────────────────────────────────────────

    await supabase
      .from('students')
      .update({
        last_scan_at: now,
        current_status: 'in-class'
      })
      .eq('id', student.id);

    // ─── 8. Log Success ─────────────────────────────────────────────────────

    await logScan(supabase, {
      schoolId,
      sessionId,
      teacherId: teacherId || user.id,
      cardId,
      rawPayload: normalized,
      result: 'success',
      message: 'Attendance recorded successfully'
    });

    // ─── 9. Return Success ──────────────────────────────────────────────────

    return NextResponse.json({
      ok: true,
      result: 'success',
      message: 'Attendance recorded',
      student: {
        id: student.id,
        name: student.full_name_en || student.full_name_ar,
        nameAr: student.full_name_ar,
        grade: student.grade,
        section: student.section
      },
      record: {
        id: attendanceRecord.id,
        scannedAt: attendanceRecord.scanned_at
      }
    });

  } catch (error) {
    console.error('Scan card error:', error);
    return NextResponse.json({
      ok: false,
      result: 'error',
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}

// ─── Helper: Log Scan ───────────────────────────────────────────────────────

async function logScan(
  supabase: any,
  params: {
    schoolId: string;
    sessionId: string;
    teacherId: string;
    cardId: string | null;
    rawPayload: string;
    result: string;
    message: string;
  }
) {
  try {
    await supabase
      .from('attendance_scan_logs')
      .insert({
        school_id: params.schoolId,
        session_id: params.sessionId,
        teacher_id: params.teacherId,
        card_id: params.cardId,
        raw_payload: params.rawPayload,
        result: params.result,
        message: params.message
      });
  } catch (error) {
    console.error('Failed to log scan:', error);
  }
}
