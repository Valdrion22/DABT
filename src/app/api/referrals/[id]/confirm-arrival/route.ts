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

    if (!['student_affairs', 'principal', 'vice_principal', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const method = body.method ?? body.arrival_method ?? 'manual';

    const { data: referral, error: fetchError } = await supabase
      .from('administrative_referrals')
      .select('id, expected_arrival_at, school_id, arrival_status')
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .single();

    if (fetchError || !referral) {
      return NextResponse.json({ error: 'Referral not found' }, { status: 404 });
    }

    if (referral.arrival_status !== 'pending') {
      return NextResponse.json({ error: 'Referral already processed' }, { status: 409 });
    }

    const now = new Date();
    const expected = referral.expected_arrival_at ? new Date(referral.expected_arrival_at) : now;
    const delayMinutes = Math.max(0, Math.floor((now.getTime() - expected.getTime()) / 60000));

    let arrivalStatus: 'on_time' | 'late' | 'overdue' = 'on_time';
    if (delayMinutes > 5) arrivalStatus = 'overdue';
    else if (delayMinutes > 3) arrivalStatus = 'late';

    const { data, error } = await supabase
      .from('administrative_referrals')
      .update({
        arrived_at: now.toISOString(),
        arrival_status: arrivalStatus,
        arrival_method: method,
        delay_minutes: delayMinutes,
        scanned_by: user.id,
        updated_at: now.toISOString(),
      })
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (error) throw error;

    revalidateReferralPaths();

    return NextResponse.json({ success: true, data });
  } catch (error) {

    console.error('Error confirming arrival:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
