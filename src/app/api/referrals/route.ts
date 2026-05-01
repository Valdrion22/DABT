import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/api/rate-limit';

function revalidateReferralPaths() {
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/referrals');
  revalidatePath('/dashboard/principal');
  revalidatePath('/dashboard/principal/referrals');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

    const { data: profile } = await supabase
      .from('users')
      .select('school_id, role, person_id')
      .eq('id', user.id)
      .single();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!['teacher', 'principal', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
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
      return NextResponse.json(
        { error: 'behavior_record_id and student_id required' },
        { status: 400 }
      );
    }

    // Verify behavior incident exists and belongs to this school
    const { data: incident, error: incidentError } = await supabase
      .from('behavior_incidents')
      .select('id, school_id')
      .eq('id', behavior_record_id)
      .eq('school_id', profile.school_id)
      .single();

    if (incidentError || !incident) {
      return NextResponse.json(
        { error: 'Behavior incident not found' },
        { status: 404 }
      );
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
      .from('behavior_incidents')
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
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
