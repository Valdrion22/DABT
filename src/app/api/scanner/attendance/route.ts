/**
 * Attendance Scanner API
 * POST /api/scanner/attendance
 * 
 * Records attendance from QR scan
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recordAttendanceFromQr } from '@/lib/scanner';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Get user details
    const { data: userDetails } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();
    
    if (!userDetails) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const { qrPayload, sessionId, grade, section, subject, periodId, date } = body;
    
    if (!qrPayload) {
      return NextResponse.json(
        { error: 'QR payload is required' },
        { status: 400 }
      );
    }
    
    // Record attendance
    const result = await recordAttendanceFromQr(qrPayload, {
      teacherId: user.id,
      schoolId: userDetails.school_id,
      sessionId,
      grade,
      section,
      subject,
      periodId,
      date: date || new Date().toISOString().split('T')[0],
    });
    
    if (!result.ok) {
      return NextResponse.json(
        { 
          ok: false,
          result: result.result,
          message: result.message,
          student: result.student,
        },
        { status: result.result === 'already_recorded' ? 200 : 400 }
      );
    }
    
    return NextResponse.json({
      ok: true,
      result: result.result,
      message: result.message,
      student: result.student,
      attendanceId: result.attendanceId,
    });
    
  } catch (error) {
    console.error('Attendance scan API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
