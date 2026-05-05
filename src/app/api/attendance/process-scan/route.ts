/**
 * POST /api/attendance/process-scan
 * Process attendance scan with health card privilege checks
 * 
 * ONLY accepts: DABT:CARD:{card_id} format
 * Uses student_cards table for validation
 * 
 * Handles:
 * - Early dismissal auto-cancel late
 * - Health card privilege validation
 * - Attendance log creation
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { autoCancelLateIfEarlyDismissal } from '@/lib/health-cards/privilege-system';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    
    const { 
      cardId,  // DABT:CARD:{uuid} format
      sessionId, 
      scannerLocation,
      arrivalTime 
    } = body;

    if (!cardId || !sessionId) {
      return NextResponse.json(
        { success: false, error: 'Card ID and session ID required' },
        { status: 400 }
      );
    }

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get school_id from users table
    const { data: userData, error: userDataError } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (userDataError || !userData?.school_id) {
      return NextResponse.json(
        { success: false, error: 'No school ID found for user' },
        { status: 403 }
      );
    }

    const schoolId = userData.school_id;

    // CSRF protection
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }

    // Role check
    if (!['teacher', 'attendance_officer', 'admin', 'principal', 'vice_principal'].includes(userData.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // ─── 1. Parse and Validate QR Format ────────────────────────────────────

    const normalized = cardId.trim();
    
    // Only accept DABT:CARD:{card_id} format
    if (!normalized.startsWith('DABT:CARD:')) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR format. Expected: DABT:CARD:{uuid}' },
        { status: 400 }
      );
    }

    const extractedCardId = normalized.replace('DABT:CARD:', '');
    
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(extractedCardId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid card ID format' },
        { status: 400 }
      );
    }

    // ─── 2. Lookup Student via student_cards ────────────────────────────────

    const { data: cardData, error: cardError } = await supabase
      .from('student_cards')
      .select('id, student_id, status, expires_at, school_id')
      .eq('id', extractedCardId)
      .single();

    if (cardError || !cardData) {
      return NextResponse.json(
        { success: false, error: 'Card not found' },
        { status: 404 }
      );
    }

    // Validate card belongs to school
    if (cardData.school_id !== schoolId) {
      return NextResponse.json(
        { success: false, error: 'Card belongs to different school' },
        { status: 403 }
      );
    }

    // Validate card is active
    if (cardData.status !== 'active') {
      return NextResponse.json(
        { success: false, error: `Card is ${cardData.status}` },
        { status: 400 }
      );
    }

    // Check expiration
    if (cardData.expires_at && new Date(cardData.expires_at) < new Date()) {
      return NextResponse.json(
        { success: false, error: 'Card has expired' },
        { status: 400 }
      );
    }

    const actualStudentId = cardData.student_id;

    // ─── 3. Validate Student ─────────────────────────────────────────────────

    const { data: studentRecord, error: studentError } = await supabase
      .from('students')
      .select('id, is_active, is_deleted')
      .eq('id', actualStudentId)
      .eq('school_id', schoolId)
      .single();

    if (studentError || !studentRecord) {
      return NextResponse.json(
        { success: false, error: 'Student not found in your school' },
        { status: 404 }
      );
    }

    if (!studentRecord.is_active || studentRecord.is_deleted) {
      return NextResponse.json(
        { success: false, error: 'Student is not active' },
        { status: 400 }
      );
    }

    // ─── 4. Validate Session ─────────────────────────────────────────────────

    const { data: sessionRecord, error: sessionError } = await supabase
      .from('scan_sessions')
      .select('id, school_id')
      .eq('id', sessionId)
      .single();

    if (sessionError || !sessionRecord) {
      return NextResponse.json(
        { success: false, error: 'Session not found in your school' },
        { status: 404 }
      );
    }

    if (sessionRecord.school_id !== schoolId) {
      return NextResponse.json(
        { success: false, error: 'Session belongs to different school' },
        { status: 403 }
      );
    }

    // ─── 5. Determine Late Status ────────────────────────────────────────────

    const scanTime = arrivalTime ? new Date(arrivalTime) : new Date();

    // Get current period info to determine if late
    const { data: currentPeriod } = await supabase
      .rpc('get_current_period', {
        p_school_id: schoolId,
        p_current_time: scanTime.toISOString(),
        p_day_of_week: scanTime.getDay()
      });

    let status: 'present' | 'late' = 'present';
    let isLate = false;
    let lateMinutes = 0;

    if (currentPeriod) {
      const periodStartTime = new Date(currentPeriod.start_time);
      
      // Check if arrived after period start (late)
      if (scanTime > periodStartTime) {
        const diffMs = scanTime.getTime() - periodStartTime.getTime();
        lateMinutes = Math.floor(diffMs / 60000);
        
        if (lateMinutes > 0) {
          status = 'late';
          isLate = true;
        }
      }
    }

    // ─── 6. Create Attendance Log ────────────────────────────────────────────

    const { data: attendanceLog, error: logError } = await supabase
      .from('attendance_logs')
      .insert({
        student_id: actualStudentId,
        session_id: sessionId,
        school_id: schoolId,
        card_id: extractedCardId,
        scanned_by: user.id,
        scanner_location: scannerLocation || 'Attendance Scanner',
        scanned_at: scanTime.toISOString(),
        status: status,
        is_late: isLate,
        late_minutes: isLate ? lateMinutes : null,
        scan_method: 'qr_code',
        original_status: status,
        current_status: status,
        marked_by_user_id: user.id
      })
      .select()
      .single();

    if (logError) {
      console.error('Failed to create attendance log:', logError);
      return NextResponse.json(
        { success: false, error: 'Failed to record attendance' },
        { status: 500 }
      );
    }

    // ─── 7. Check Early Dismissal Privilege ──────────────────────────────────

    let lateCancelled = false;
    let cancelReason: string | undefined;

    if (isLate) {
      const cancelResult = await autoCancelLateIfEarlyDismissal(
        actualStudentId,
        scanTime,
        schoolId
      );

      if (cancelResult.cancelled) {
        lateCancelled = true;
        cancelReason = cancelResult.reason;
        status = 'present';
        isLate = false;
        lateMinutes = 0;

        // Update the attendance log
        await supabase
          .from('attendance_logs')
          .update({
            status: 'present',
            is_late: false,
            late_minutes: null,
            current_status: 'present'
          })
          .eq('id', attendanceLog.id);
      }
    }

    // ─── 8. Update Student Last Scan ─────────────────────────────────────────

    await supabase
      .from('students')
      .update({
        last_scan_at: scanTime.toISOString(),
        current_status: status
      })
      .eq('id', actualStudentId)
      .eq('school_id', schoolId);

    // ─── 9. Return Success ────────────────────────────────────────────────────

    return NextResponse.json({
      success: true,
      data: {
        attendanceLogId: attendanceLog.id,
        status: status,
        isLate: isLate,
        lateMinutes: lateMinutes,
        lateCancelled: lateCancelled,
        cancelReason: cancelReason,
        scanTime: scanTime.toISOString()
      },
      message: lateCancelled 
        ? `Attendance recorded as present (late status auto-cancelled: ${cancelReason})`
        : `Attendance recorded as ${status}`
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
