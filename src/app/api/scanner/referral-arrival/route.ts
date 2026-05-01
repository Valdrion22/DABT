/**
 * API Route: Scanner Referral Arrival
 * Handles QR scan for student arrival at principal's office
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

export async function POST(request: NextRequest) {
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
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only principal/admin can scan arrivals
    if (!['principal', 'assistant_principal', 'vice_principal', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { qrData, referralId } = body;

    if (!qrData) {
      return NextResponse.json(
        { success: false, error: 'QR data required' },
        { status: 400 }
      );
    }

    // Parse QR data to get student ID
    const studentId = parseInt(qrData.split(':').pop() || '0');
    if (!studentId) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR code' },
        { status: 400 }
      );
    }

    // Find pending referral for this student
    let query = supabase
      .from('administrative_referrals')
      .select('*')
      .eq('school_id', profile.school_id)
      .eq('student_id', studentId)
      .eq('arrival_status', 'pending');

    if (referralId) {
      query = query.eq('id', referralId);
    }

    const { data: referral, error: fetchError } = await query
      .order('referred_at', { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !referral) {
      return NextResponse.json(
        {
          success: false,
          error: referralId
            ? 'The requested referral was not found or is no longer pending.'
            : 'No pending referral found for this student',
        },
        { status: 404 }
      );
    }

    if (String(referral.student_id) !== String(studentId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Scanned QR does not match the intended student for this referral.',
        },
        { status: 400 }
      );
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
        arrival_verification_method: 'qr_scan',
        travel_time_minutes: travelTimeMinutes,
      })
      .eq('id', referral.id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (error) throw error;

    // Log arrival verification
    const { logReferralArrival } = await import('@/lib/audit/audit-logger');
    await logReferralArrival(referral.id, referral.student_id, user.id, profile.school_id, {
      method: 'qr_scan',
      travelTimeMinutes,
    });

    revalidateReferralPaths();

    return NextResponse.json({
      success: true,
      data,
      travelTimeMinutes,
    });
  } catch (error) {
    console.error('Error marking referral arrival:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
