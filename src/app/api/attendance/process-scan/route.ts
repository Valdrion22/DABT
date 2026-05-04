import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { autoCancelLateIfEarlyDismissal } from '@/lib/health-cards/privilege-system';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

/**
 * POST /api/attendance/process-scan
 * Process attendance scan with health card privilege checks
 * 
 * Handles:
 * - Early dismissal auto-cancel late
 * - Health card privilege validation
 * - Attendance log creation
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient() as any;
    const body = await request.json();
    
    const { 
      studentId, 
      sessionId, 
      scannerLocation,
      arrivalTime 
    } = body;

    if (!studentId || !sessionId) {
      return NextResponse.json(
        { success: false, error: 'Student ID and session ID required' },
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
      .select('school_id')
      .eq('id', user.id)
      .single();

    if (userDataError || !userData?.school_id) {
      return NextResponse.json(
        { success: false, error: 'No school ID found for user' },
        { status: 403 }
      );
    }

    const schoolId = userData.school_id;
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }

    const { data: roleData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!roleData || !['teacher', 'attendance_officer', 'admin', 'principal', 'vice_principal'].includes(roleData.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Handle different QR formats
    let actualStudentId: number;
    
    if (studentId.startsWith('STUDENT:')) {
      // STUDENT:{id} or STUDENT:{id}:{token} format
      const rest = studentId.replace('STUDENT:', '');
      const idPart = rest.split(':')[0];
      actualStudentId = parseInt(idPart);
      
      // If invalid, try DB lookup by full card_token
      if (isNaN(actualStudentId)) {
        const { data: studentRecord, error: lookupError } = await supabase
          .from('students')
          .select('id')
          .eq('card_token', studentId)
          .eq('school_id', schoolId)
          .maybeSingle();
        
        if (lookupError || !studentRecord) {
          return NextResponse.json(
            { success: false, error: 'Student not found by card token' },
            { status: 404 }
          );
        }
        
        actualStudentId = studentRecord.id;
      }
    } else if (studentId.startsWith('CARD-')) {
      // New format: CARD-{hash}-{school}-{grade}-{section}-{number}
      // Look up student by card_token
      const { data: studentRecord, error: lookupError } = await supabase
        .from('students')
        .select('id')
        .eq('card_token', studentId)
        .eq('school_id', schoolId)
        .maybeSingle();
      
      if (lookupError || !studentRecord) {
        return NextResponse.json(
          { success: false, error: 'Student not found by card token' },
          { status: 404 }
        );
      }
      
      actualStudentId = studentRecord.id;
    } else if (/^\d+$/.test(studentId)) {
      // Direct numeric ID
      actualStudentId = parseInt(studentId);
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid QR format' },
        { status: 400 }
      );
    }

    const { data: studentRecord } = await supabase
      .from('students')
      .select('id')
      .eq('id', actualStudentId)
      .eq('school_id', schoolId)
      .maybeSingle();

    if (!studentRecord) {
      return NextResponse.json(
        { success: false, error: 'Student not found in your school' },
        { status: 404 }
      );
    }

    const { data: sessionRecord } = await supabase
      .from('scan_sessions')
      .select('id')
      .eq('id', sessionId)
      .eq('school_id', schoolId)
      .maybeSingle();

    if (!sessionRecord) {
      return NextResponse.json(
        { success: false, error: 'Session not found in your school' },
        { status: 404 }
      );
    }

    const scanTime = arrivalTime ? new Date(arrivalTime) : new Date();

    // Get current period info to determine if late
    const { data: currentPeriod } = await supabase
      .rpc('get_current_period', {
        p_school_id: schoolId,
        p_current_time: scanTime.toISOString()
      });

    let status: 'present' | 'late' = 'present';
    let isLate = false;
    let lateMinutes = 0;

    if (currentPeriod && currentPeriod.length > 0) {
      const period = currentPeriod[0];
      const periodStartTime = new Date(period.start_time);
      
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

    // Create attendance log
    const { data: attendanceLog, error: logError } = await supabase
      .from('attendance_logs')
      .insert({
        student_id: actualStudentId,
        session_id: sessionId,
        school_id: schoolId,
        scanned_by: user.id,
        scanner_location: scannerLocation || 'Attendance Scanner',
        scanned_at: scanTime.toISOString(),
        status: status,
        is_late: isLate,
        late_minutes: isLate ? lateMinutes : null,
        scan_method: 'qr_scan',
        original_status: status,
        current_status: status,
        // Must match migrations/current.sql attendance_logs schema.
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

    // Check for early dismissal privilege and auto-cancel late if applicable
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
      }
    }

    // Update student's last scan time
    await supabase
      .from('students')
      .update({
        last_scan_at: scanTime.toISOString(),
        current_status: status
      })
      .eq('id', actualStudentId)
      .eq('school_id', schoolId);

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
