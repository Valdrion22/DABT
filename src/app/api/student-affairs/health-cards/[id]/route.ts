import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

function revalidateHealthCardPaths() {
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/health-cards');
  revalidatePath('/dashboard/student-affairs/profile');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

export async function PATCH(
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
  const { id } = await params;

  const { data, error } = await supabase
    .from('health_cards')
    .update({
      ...body,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('school_id', userData.school_id)
    .select()
    .single();

  if (error) {
    console.error('Error updating health card:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateHealthCardPaths();
  return NextResponse.json({ data });
}

export async function DELETE(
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

  const { id } = await params;

  // Soft delete by setting is_active = false
  const { data, error } = await supabase
    .from('health_cards')
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('school_id', userData.school_id)
    .select()
    .single();

  if (error) {
    console.error('Error deactivating health card:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateHealthCardPaths();
  return NextResponse.json({ data });
}
