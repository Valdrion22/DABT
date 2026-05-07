import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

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

    if (!['teacher', 'student_affairs', 'principal', 'vice_principal', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const method = body.method ?? body.verification_method ?? 'manual_button';

    const { data: exitRequest, error: fetchError } = await supabase
      .from('exit_requests')
      .select('id, status, requested_at, school_id')
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .single();

    if (fetchError || !exitRequest) {
      return NextResponse.json({ error: 'Exit not found' }, { status: 404 });
    }

    if (exitRequest.status !== 'approved' && exitRequest.status !== 'overdue') {
      return NextResponse.json({ error: 'Exit not active' }, { status: 409 });
    }

    const returnedAt = new Date();
    const actualDurationMinutes = exitRequest.requested_at
      ? Math.round((returnedAt.getTime() - new Date(exitRequest.requested_at).getTime()) / 60000)
      : 0;

    const { data, error } = await supabase
      .from('exit_requests')
      .update({
        status: 'returned',
        returned_at: returnedAt.toISOString(),
        actual_duration_minutes: actualDurationMinutes,
        return_verified_by: user.id,
        return_verification_method: method,
      })
      .eq('id', params.id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (error) throw error;

    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/active-exits');
    revalidatePath('/dashboard/late-returns');
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/live-movement');
    revalidatePath('/dashboard/student-affairs');
    revalidatePath('/dashboard/student-affairs/active-exits');
    revalidatePath('/dashboard/student-affairs/late-returns');
    revalidatePath('/dashboard');

    return NextResponse.json({ success: true, data });
  } catch (error) {

    console.error('Error marking return:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
