/**
 * API Route: Mark Referral Arrival
 * Handles QR scan or manual check-in when student arrives at principal's office
 */

import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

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
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only principal/admin can mark arrivals
    if (!['principal', 'vice_principal', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const method = body.method ?? 'manual'; // 'qr_scan' | 'manual'

    // Get referral
    const { data: referral, error: fetchError } = await supabase
      .from('administrative_referrals')
      .select('id, arrival_status, referred_at, school_id, student_id')
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .single();

    if (fetchError || !referral) {
      return NextResponse.json({ error: 'Referral not found' }, { status: 404 });
    }

    if (referral.arrival_status !== 'pending') {
      return NextResponse.json({ error: 'Referral already processed' }, { status: 409 });
    }

    const arrivedAt = new Date();
    const travelTimeMinutes = Math.round(
      (arrivedAt.getTime() - new Date(referral.referred_at).getTime()) / 60000
    );

    // Update referral
    const { data, error } = await supabase
      .from('administrative_referrals')
      .update({
        arrival_status: 'arrived',
        arrived_at: arrivedAt.toISOString(),
        arrival_verified_by: user.id,
        arrival_verification_method: method,
        travel_time_minutes: travelTimeMinutes,
      })
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (error) throw error;

    // Log arrival verification
    const { logReferralArrival } = await import('@/lib/audit/audit-logger');
    await logReferralArrival(referral.id, referral.student_id, user.id, profile.school_id, {
      method,
      travelTimeMinutes,
    });

    revalidateReferralPaths();

    return NextResponse.json({ success: true, data, travelTimeMinutes });
  } catch (error) {

    console.error('Error marking arrival:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
