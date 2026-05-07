import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import { LEADERSHIP_ROLES, hasAllowedRole } from '@/lib/auth/role-groups';
import { badRequest, forbidden, internalServerError, notFound, unauthorized } from '@/lib/api/http-response';

const ALLOWED_DECIDER_ROLES = LEADERSHIP_ROLES;

function revalidateReferralPaths() {
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/referrals');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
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
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile?.school_id || !hasAllowedRole(profile.role, ALLOWED_DECIDER_ROLES)) {
      return forbidden();
    }

    const body = await request.json().catch(() => ({}));
    const { decision } = body;

    if (!decision || typeof decision !== 'string') {
      return badRequest('decision required');
    }

    // Sanitize and validate decision text
    const sanitizedDecision = decision.trim();
    
    if (sanitizedDecision.length === 0) {
      return badRequest('decision cannot be empty');
    }
    
    if (sanitizedDecision.length > 2000) {
      return badRequest('decision too long (max 2000 chars)');
    }

    const { data: referral, error: fetchError } = await supabase
      .from('administrative_referrals')
      .select('id, school_id')
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .single();

    if (fetchError || !referral) {
      return notFound('Referral not found');
    }

    const { data, error } = await supabase
      .from('administrative_referrals')
      .update({
        admin_decision: sanitizedDecision,
        decided_by: user.id,
        decided_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (error) throw error;

    revalidateReferralPaths();

    return NextResponse.json({ success: true, data });
  } catch (error) {

    console.error('Error recording decision:', error);
    return internalServerError(error instanceof Error ? error.message : undefined);
  }
}
