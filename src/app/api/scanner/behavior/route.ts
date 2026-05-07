/**
 * Behavior Scanner API
 * POST /api/scanner/behavior
 * 
 * Records behavior incidents (positive/negative)
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { recordBehaviorFromQr, recordBehaviorManual } from '@/lib/scanner';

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
    const { 
      qrPayload, 
      studentId,
      behaviorType, 
      incidentType, 
      severityLevel, 
      description, 
      descriptionAr,
      location,
      periodNumber,
    } = body;
    
    if (!behaviorType || !incidentType || !description) {
      return NextResponse.json(
        { error: 'Behavior type, incident type, and description are required' },
        { status: 400 }
      );
    }
    
    let result;
    
    if (qrPayload) {
      // Record from QR scan
      result = await recordBehaviorFromQr(qrPayload, {
        teacherId: user.id,
        schoolId: userDetails.school_id,
        behaviorType,
        incidentType,
        severityLevel,
        description,
        descriptionAr,
        location,
        periodNumber,
      });
    } else if (studentId) {
      // Record manually (student selected from list)
      result = await recordBehaviorManual(studentId, {
        teacherId: user.id,
        schoolId: userDetails.school_id,
        behaviorType,
        incidentType,
        severityLevel,
        description,
        descriptionAr,
        location,
        periodNumber,
      });
    } else {
      return NextResponse.json(
        { error: 'Either QR payload or student ID is required' },
        { status: 400 }
      );
    }
    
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
      incident: result.incident,
    });
    
  } catch (error) {

    
    console.error('Behavior recording API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
