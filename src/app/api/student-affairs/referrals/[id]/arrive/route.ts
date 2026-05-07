import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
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
  const supabase = await createClient();
  const csrfCheck = await withCSRFProtection(request);
  if (!csrfCheck.valid) {
    return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
  }
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData || !['student_affairs', 'principal', 'admin'].includes(userData.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const { arrival_method = 'manual' } = body;

  const referralId = (await params).id;
  const now = new Date();

  // Get referral to calculate delay
  const { data: referral, error: fetchError } = await supabase
    .from('administrative_referrals')
    .select('expected_arrival_at')
    .eq('id', referralId)
    .eq('school_id', userData.school_id)
    .single();

  if (fetchError || !referral) {
    return NextResponse.json({ error: 'Referral not found' }, { status: 404 });
  }

  const expectedArrival = new Date(referral.expected_arrival_at);
  const delayMinutes = Math.floor((now.getTime() - expectedArrival.getTime()) / 60000);
  
  let arrivalStatus = 'on_time';
  if (delayMinutes > 5) {
    arrivalStatus = 'overdue';
  } else if (delayMinutes > 3) {
    arrivalStatus = 'late';
  }

  const updateData: any = {
    arrived_at: now.toISOString(),
    arrival_status: arrivalStatus,
    delay_minutes: Math.max(0, delayMinutes),
    arrival_method,
    updated_at: now.toISOString(),
  };

  if (arrival_method === 'scan') {
    updateData.scanned_by = user.id;
  }

  const { data, error } = await supabase
    .from('administrative_referrals')
    .update(updateData)
    .eq('id', referralId)
    .eq('school_id', userData.school_id)
    .select()
    .single();

  if (error) {
    console.error('Error marking referral arrived:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateReferralPaths();

  return NextResponse.json({ data });
}
