/**
 * Exit Request Scanner API
 * POST /api/scanner/exit-request - Create exit request
 * POST /api/scanner/exit-request/start - Start exit timer
 * POST /api/scanner/exit-request/return - Record return
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createExitRequest, startExitTimer, recordExitReturn } from '@/lib/scanner';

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
    const { action, qrPayload, rawPayload, exitRequestId, destinationId, reason, expectedDurationMinutes } = body;
    const scanPayload = qrPayload || rawPayload;
    
    // Handle different actions
    if (action === 'create') {
      // Create exit request
      if (!scanPayload || !destinationId) {
        return NextResponse.json(
          { error: 'QR payload and destination ID are required' },
          { status: 400 }
        );
      }
      
      const result = await createExitRequest(scanPayload, {
        teacherId: user.id,
        schoolId: userDetails.school_id,
        destinationId,
        reason,
        expectedDurationMinutes,
      });
      
      return NextResponse.json(result, { status: result.ok ? 200 : 400 });
      
    } else if (action === 'start') {
      // Start exit timer (teacher clicks "الطالب خرج من عندي")
      if (!exitRequestId) {
        return NextResponse.json(
          { error: 'Exit request ID is required' },
          { status: 400 }
        );
      }
      
      const result = await startExitTimer(
        exitRequestId,
        user.id,
        userDetails.school_id
      );
      
      return NextResponse.json(result, { status: result.ok ? 200 : 400 });
      
    } else if (action === 'return') {
      // Record student return
      if (!scanPayload) {
        return NextResponse.json(
          { error: 'QR payload is required' },
          { status: 400 }
        );
      }
      
      const result = await recordExitReturn(
        scanPayload,
        user.id,
        userDetails.school_id
      );
      
      return NextResponse.json(result, { status: result.ok ? 200 : 400 });
      
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be: create, start, or return' },
        { status: 400 }
      );
    }
    
  } catch (error) {

    
    console.error('Exit request API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
