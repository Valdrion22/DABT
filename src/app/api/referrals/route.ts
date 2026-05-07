import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/api/rate-limit';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import { LEADERSHIP_ROLES, hasAllowedRole } from '@/lib/auth/role-groups';
import { badRequest, forbidden, internalServerError, notFound, unauthorized } from '@/lib/api/http-response';

function revalidateReferralPaths() {
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/referrals');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return forbidden(csrfCheck.reason);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id, role:active_role, person_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile?.school_id) {
      return forbidden('Missing school profile');
    }

    // Rate limit: 10 referrals per minute per user
    const rateLimit = checkRateLimit({
      identifier: user.id,
      maxRequests: 10,
      windowSeconds: 60,
      namespace: 'create-referral',
    });

    if (!rateLimit.allowed) {
      // Log audit event
      const { logRateLimitExceeded } = await import('@/lib/audit/audit-logger');
      await logRateLimitExceeded(user.id, profile.school_id, 'create-referral', {
        limit: rateLimit.limit,
        windowSeconds: 60,
      });
      
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
            'X-RateLimit-Limit': String(rateLimit.limit),
            'X-RateLimit-Remaining': String(rateLimit.remaining),
            'X-RateLimit-Reset': String(rateLimit.resetAt),
          },
        }
      );
    }

    if (!hasAllowedRole(profile.role, ['teacher', ...LEADERSHIP_ROLES])) {
      return forbidden();
    }

    const body = await request.json();
    const {
      behavior_record_id,
      student_id,
      class_session_id,
      period_id,
      reason,
      expected_arrival_minutes = 3,
    } = body;

    if (!behavior_record_id || !student_id) {
      return badRequest('behavior_record_id and student_id required');
    }

    // Verify behavior incident exists and belongs to this school
    const { data: incident, error: incidentError } = await supabase
      .from('behavior_records')
      .select('id, school_id, student_id, teacher_id')
      .eq('id', behavior_record_id)
      .eq('school_id', profile.school_id)
      .single();

    if (incidentError || !incident) {
      return notFound('Behavior incident not found');
    }

    if (incident.student_id !== student_id) {
      return badRequest('Incident/student mismatch');
    }

    if (profile.role === 'teacher' && incident.teacher_id && incident.teacher_id !== user.id) {
      return forbidden('Teachers can only escalate their own incidents');
    }

    // Check if referral already exists for this incident
    const { data: existing } = await supabase
      .from('administrative_referrals')
      .select('id')
      .eq('behavior_record_id', behavior_record_id)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: 'Referral already exists for this incident' },
        { status: 409 }
      );
    }

    const now = new Date();
    const expectedArrival = new Date(now.getTime() + expected_arrival_minutes * 60000);

    const { data, error } = await supabase
      .from('administrative_referrals')
      .insert({
        behavior_record_id,
        school_id: profile.school_id,
        student_id,
        teacher_id: user.id,
        class_session_id,
        period_id,
        reason,
        referred_at: now.toISOString(),
        expected_arrival_at: expectedArrival.toISOString(),
        arrival_status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    // Update behavior incident to mark as escalated
    await supabase
      .from('behavior_records')
      .update({
        escalation_level: 'administrative_referral',
        visibility_scope: 'admin_priority',
        requires_admin_decision: true,
        updated_at: now.toISOString(),
      })
      .eq('id', behavior_record_id);

    revalidateReferralPaths();

    return NextResponse.json({ success: true, data });
  } catch (error) {

    console.error('Error creating referral:', error);
    return internalServerError(error instanceof Error ? error.message : undefined);
  }
}
