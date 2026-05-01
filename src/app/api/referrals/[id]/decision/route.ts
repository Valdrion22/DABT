import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

const ALLOWED_DECIDER_ROLES = ['principal', 'assistant_principal', 'admin'];

function revalidateReferralPaths() {
  revalidatePath('/dashboard/referrals');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/referrals');
  revalidatePath('/dashboard/principal');
  revalidatePath('/dashboard/principal/referrals');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!profile?.school_id || !ALLOWED_DECIDER_ROLES.includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { decision } = body;

    if (!decision || typeof decision !== 'string') {
      return NextResponse.json({ error: 'decision required' }, { status: 400 });
    }

    // Sanitize and validate decision text
    const sanitizedDecision = decision.trim();
    
    if (sanitizedDecision.length === 0) {
      return NextResponse.json({ error: 'decision cannot be empty' }, { status: 400 });
    }
    
    if (sanitizedDecision.length > 2000) {
      return NextResponse.json({ error: 'decision too long (max 2000 chars)' }, { status: 400 });
    }

    const { data: referral, error: fetchError } = await supabase
      .from('administrative_referrals')
      .select('id, school_id')
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .single();

    if (fetchError || !referral) {
      return NextResponse.json({ error: 'Referral not found' }, { status: 404 });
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
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
