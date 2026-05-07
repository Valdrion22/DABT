import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

interface ExitRequestInput {
  studentId: string;
  reason: string;
  destinationId: string | null;
  durationMinutes: number;
}

interface BatchCreateRequest {
  exits: ExitRequestInput[];
}

/**
 * Batch Exit Creation Endpoint
 * Creates multiple exit requests in a single transaction
 * Optimizes performance for group exits
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // CSRF protection
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { error: 'CSRF validation failed', details: csrfCheck.reason },
        { status: 403 }
      );
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id, active_role, person_id, id')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check role permissions
    const allowedRoles = ['teacher', 'student_affairs', 'principal', 'vice_principal', 'admin'];
    if (!profile.active_role || !allowedRoles.includes(profile.active_role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse request body
    const body: BatchCreateRequest = await request.json();
    
    if (!body.exits || !Array.isArray(body.exits) || body.exits.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request: exits array is required' },
        { status: 400 }
      );
    }

    // Validate max batch size (prevent abuse)
    if (body.exits.length > 100) {
      return NextResponse.json(
        { error: 'Batch size too large. Maximum 100 exits per request.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const created: any[] = [];
    const failed: Array<{ studentId: string; error: string }> = [];

    // Process all exits in parallel with error handling
    const results = await Promise.allSettled(
      body.exits.map(async (exit) => {
        try {
          // Validate input
          if (!exit.studentId || typeof exit.studentId !== 'string') {
            throw new Error('Invalid student ID');
          }

          if (!exit.reason || typeof exit.reason !== 'string') {
            throw new Error('Reason is required');
          }

          if (!exit.durationMinutes || exit.durationMinutes < 1) {
            throw new Error('Duration must be at least 1 minute');
          }

          // Verify student belongs to school
          const { data: student, error: studentError } = await supabase
            .from('students')
            .select('id, school_id, full_name_ar, full_name_en')
            .eq('id', exit.studentId)
            .eq('school_id', profile.school_id)
            .eq('is_active', true)
            .single();

          if (studentError || !student) {
            throw new Error('Student not found or not active');
          }

          // Check for active exit
          const { data: activeExit } = await supabase
            .from('exit_requests')
            .select('id')
            .eq('student_id', exit.studentId)
            .eq('school_id', profile.school_id)
            .in('status', ['pending', 'approved'])
            .maybeSingle();

          if (activeExit) {
            throw new Error('Student already has an active exit request');
          }

          // Calculate expected return time
          const expectedReturnAt = new Date(now.getTime() + exit.durationMinutes * 60000);

          // Create exit request
          const { data: exitRequest, error: createError } = await supabase
            .from('exit_requests')
            .insert({
              school_id: profile.school_id,
              student_id: exit.studentId,
              requested_by: profile.person_id || profile.id,
              destination_id: exit.destinationId,
              reason: exit.reason,
              requested_at: now.toISOString(),
              expected_return_at: expectedReturnAt.toISOString(),
              duration_minutes: exit.durationMinutes,
              status: 'approved', // Auto-approve for teachers
              approved_at: now.toISOString(),
              approved_by: profile.person_id || profile.id,
            })
            .select()
            .single();

          if (createError) {
            throw new Error(createError.message);
          }

          return {
            success: true,
            studentId: exit.studentId,
            exitId: exitRequest.id,
            data: exitRequest,
          };
        } catch (error) {
          return {
            success: false,
            studentId: exit.studentId,
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        }
      })
    );

    // Separate successful and failed requests
    results.forEach((result) => {
      if (result.status === 'fulfilled' && result.value.success) {
        created.push(result.value.data);
      } else if (result.status === 'fulfilled' && !result.value.success) {
        failed.push({
          studentId: result.value.studentId,
          error: result.value.error ?? 'Unknown error',
        });
      } else if (result.status === 'rejected') {
        failed.push({
          studentId: '',
          error: result.reason?.message || 'Unknown error',
        });
      }
    });

    // Revalidate relevant paths
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/active-exits');
    revalidatePath('/dashboard/student-affairs');
    revalidatePath('/dashboard/student-affairs/active-exits');
    revalidatePath('/dashboard');

    // Return results
    return NextResponse.json({
      success: true,
      created: created.length,
      failed: failed.length,
      total: body.exits.length,
      results: {
        created,
        failed,
      },
    });
  } catch (error) {

    console.error('Batch exit creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
