/**
 * POST /api/attendance/close-session
 * Close an attendance session
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface CloseSessionRequest {
  sessionId: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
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

    // Update session status
    const { error: updateError } = await supabase
      .from('scan_sessions')
      .update({
        status: 'completed',
        ended_at: new Date().toISOString()
      })
      .eq('id', sessionId)
      .eq('teacher_id', user.id);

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
