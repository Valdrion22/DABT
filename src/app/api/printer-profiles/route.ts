import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData?.school_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: profiles, error } = await supabase
    .from('printer_profiles')
    .select('*')
    .eq('school_id', userData.school_id)
    .eq('user_id', user.id)
    .order('is_default', { ascending: false })
    .order('last_used_at', { ascending: false });

  if (error) {
    console.error('Error fetching printer profiles:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: profiles });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const csrfCheck = await withCSRFProtection(request);
  if (!csrfCheck.valid) {
    return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
  }

  const body = await request.json();
  const {
    profile_name,
    cards_per_page_default,
    feed_direction,
    face_orientation,
    rotation_degrees,
    margin_offset_x,
    margin_offset_y,
    is_default,
  } = body;

  if (!profile_name) {
    return NextResponse.json(
      { error: 'profile_name required' },
      { status: 400 }
    );
  }

  // Verify user belongs to school
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData?.school_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: profile, error } = await supabase
    .from('printer_profiles')
    .insert({
      school_id: userData.school_id,
      user_id: user.id,
      profile_name,
      cards_per_page_default: cards_per_page_default || 8,
      feed_direction: feed_direction || 'top_to_bottom',
      face_orientation: face_orientation || 'face_up',
      rotation_degrees: rotation_degrees || 0,
      margin_offset_x: margin_offset_x || 0,
      margin_offset_y: margin_offset_y || 0,
      is_default: is_default || false,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating printer profile:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: profile });
}

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const csrfCheck = await withCSRFProtection(request);
  if (!csrfCheck.valid) {
    return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
  }

  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const { data: profile, error } = await supabase
    .from('printer_profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating printer profile:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: profile });
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const csrfCheck = await withCSRFProtection(request);
  if (!csrfCheck.valid) {
    return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const { error } = await supabase
    .from('printer_profiles')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    console.error('Error deleting printer profile:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
