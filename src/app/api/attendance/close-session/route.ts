/**
 * POST /api/attendance/close-session
 * Close an attendance session
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAuthContext } from '@/lib/supabase/auth';
import { finalizeAttendanceSession } from '@/db/mutations/attendance.mutations';

interface CloseSessionRequest {
  sessionId: string;
}

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext();
    if (!authContext) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized'
      }, { status: 401 });
    }

    const body: CloseSessionRequest = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json({
        success: false,
        error: 'Session ID required'
      }, { status: 400 });
    }

    const supabase = await createClient();
    const { error: updateError } = await finalizeAttendanceSession(supabase, {
      schoolId: authContext.schoolId,
      sessionId,
      finalizedBy: authContext.profile.id,
    });

    if (updateError) {
      console.error('Failed to close session:', updateError);
      return NextResponse.json({
        success: false,
        error: 'Failed to close session'
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true
    });

  } catch (error) {


    console.error('Close session error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}
