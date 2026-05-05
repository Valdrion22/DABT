/**
 * QR Attendance Scan API - Handles individual card scans
 * 
 * POST /api/attendance/scan-card
 * Body: { sessionId, studentId, scannedAt }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body = await request.json();
    const { sessionId, studentId, scannedAt } = body;

    if (!sessionId || !studentId) {
      return NextResponse.json(
        { error: 'Missing required fields: sessionId, studentId' },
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
        { error: 'User school not found' },
        { status: 403 }
      );
    }

    // 4. Verify session belongs to this school
    const { data: session } = await supabase
      .from('scan_sessions')
      .select('school_id, status')
      .eq('id', sessionId)
      .single();

    if (!session || session.school_id !== userData.school_id) {
      return NextResponse.json(
        { error: 'Session not found or access denied' },
        { status: 403 }
      );
    }

    if (session.status !== 'active') {
      return NextResponse.json(
        { error: 'Session is not active' },
        { status: 400 }
      );
    }

    // 5. Check if student already scanned in this session
    const { data: existing } = await supabase
      .from('attendance_logs')
      .select('id')
      .eq('session_id', sessionId)
      .eq('student_id', studentId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { 
          success: false,
          message: 'Student already scanned in this session',
          duplicate: true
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
        student_id: parseInt(studentId, 10),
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
        { error: 'Failed to record attendance', details: insertError.message },
        { status: 500 }
      );
    }

    // 7. Update session counters (optional - non-blocking)
    // Note: RPC function may not exist yet, so we skip this for now
    // The scanner client will handle counter updates via batch-submit

    return NextResponse.json({
      success: true,
      message: 'Attendance recorded successfully',
      data: attendanceLog,
    });

  } catch (error) {
    console.error('[scan-card] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
