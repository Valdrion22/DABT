import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { calculateExitAllowedDuration } from '@/lib/exits/duration-calculator';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

/**
 * POST /api/exits/check-health-card
 * Check health card privileges before creating exit
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient() as any;
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    const { studentId, destinationId, requestedDuration } = body;

    if (!studentId || !destinationId) {
      return NextResponse.json(
        { success: false, error: 'Student ID and destination ID required' },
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
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (userDataError || !userData?.school_id) {
      return NextResponse.json(
        { success: false, error: 'No school ID found for user' },
        { status: 403 }
      );
    }

    const schoolId = userData.school_id;

    // Calculate duration with health card rules
    try {
      const result = await calculateExitAllowedDuration({
        studentId,
        schoolId,
        destinationId,
        teacherId: user.id,
        currentTime: new Date()
      });

      return NextResponse.json({
        success: true,
        data: {
          allowedMinutes: result.allowedMinutes,
          minimumMinutes: result.minimumMinutes,
          canTeacherReduce: result.canTeacherReduce,
          healthCardApplied: result.healthCardApplied,
          warnings: result.warnings,
          requiresScanReturn: result.requiresScanReturn,
          source: result.source
        }
      });

    } catch (error) {
      // Validation error (e.g., max exits reached, period restriction)
      return NextResponse.json({
        success: false,
        error: error instanceof Error ? error.message : 'Exit validation failed',
        isValidationError: true
      }, { status: 400 });
    }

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
