/**
 * Student Status Checker API (Hallway Checker)
 * POST /api/scanner/student-status
 * 
 * Checks if student should be where they are
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkStudentStatus } from '@/lib/scanner';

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
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();
    
    if (!userDetails) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const { qrPayload, location, checkTime } = body;
    
    if (!qrPayload) {
      return NextResponse.json(
        { error: 'QR payload is required' },
        { status: 400 }
      );
    }
    
    // Check student status
    const result = await checkStudentStatus(qrPayload, {
      teacherId: user.id,
      schoolId: userDetails.school_id,
      location,
      checkTime,
    });
    
    if (!result.ok) {
      return NextResponse.json(
        { 
          ok: false,
          result: result.result,
          message: result.message,
          messageAr: result.messageAr,
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json({
      ok: true,
      result: result.result,
      message: result.message,
      messageAr: result.messageAr,
      student: result.student,
      status: result.status,
    });
    
  } catch (error) {

    
    console.error('Student status check API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
