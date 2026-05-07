/**
 * Health Card Scanner API
 * POST /api/scanner/health-check
 * 
 * Shows health privileges for a student (operational only for teachers)
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkHealthCard } from '@/lib/scanner';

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
    
    // Only teachers can check health cards
    if (!['teacher', 'principal', 'vice_principal', 'student_affairs'].includes(userDetails.role)) {
      return NextResponse.json(
        { error: 'Only teachers can check health cards' },
        { status: 403 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const { qrPayload } = body;
    
    if (!qrPayload) {
      return NextResponse.json(
        { error: 'QR payload is required' },
        { status: 400 }
      );
    }
    
    // Check health card
    const result = await checkHealthCard(qrPayload, {
      teacherId: user.id,
      schoolId: userDetails.school_id,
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
      healthCard: result.healthCard,
    });
    
  } catch (error) {

    
    console.error('Health card check API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
