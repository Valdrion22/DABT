/**
 * Student Affairs Referral Scanner API
 * POST /api/scanner/referral - Create referral or record arrival
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createReferral, recordReferralArrival } from '@/lib/scanner';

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
    const { action, qrPayload, reason, reasonDetails, priority, location, expectedArrivalMinutes } = body;
    
    // Handle different actions
    if (action === 'create') {
      // Create referral (teacher sends student to student affairs)
      if (!qrPayload || !reason) {
        return NextResponse.json(
          { error: 'QR payload and reason are required' },
          { status: 400 }
        );
      }
      
      const result = await createReferral(qrPayload, {
        teacherId: user.id,
        schoolId: userDetails.school_id,
        reason,
        reasonDetails,
        priority,
        location,
        expectedArrivalMinutes,
      });
      
      return NextResponse.json(result, { status: result.ok ? 200 : 400 });
      
    } else if (action === 'arrival') {
      // Record student arrival at student affairs
      if (!qrPayload) {
        return NextResponse.json(
          { error: 'QR payload is required' },
          { status: 400 }
        );
      }
      
      // Only student affairs staff can record arrivals
      if (userDetails.role !== 'student_affairs') {
        return NextResponse.json(
          { error: 'Only student affairs staff can record arrivals' },
          { status: 403 }
        );
      }
      
      const result = await recordReferralArrival(
        qrPayload,
        user.id,
        userDetails.school_id
      );
      
      return NextResponse.json(result, { status: result.ok ? 200 : 400 });
      
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be: create or arrival' },
        { status: 400 }
      );
    }
    
  } catch (error) {

    
    console.error('Referral API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
