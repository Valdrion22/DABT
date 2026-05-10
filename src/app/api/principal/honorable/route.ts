import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getPrincipalProfile(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { profile: null, status: 401 as const };

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id, active_role, profile_roles(role)')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!profile?.school_id) return { profile: null, status: 404 as const };

  const granted = [
    ...(profile.active_role ? [profile.active_role] : []),
    ...((profile.profile_roles || []).map((r: any) => r.role)),
  ];
  const allowed = ['principal', 'vice_principal', 'admin'];
  if (!granted.some((r) => allowed.includes(r))) {
    return { profile: null, status: 403 as const };
  }

  return { profile, status: 200 as const };
}

/** Create an honorable behavior record (principal-only). */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { profile, status } = await getPrincipalProfile(supabase);
  if (!profile) return NextResponse.json({ error: 'Forbidden' }, { status });

  const body = await request.json().catch(() => ({}));
  const {
    student_id,
    title,
    description,
    category,
    honorable_notes,
    occurred_at,
    severity,
  } = body as Record<string, string | undefined>;

  if (!student_id || !UUID_RE.test(student_id)) {
    return NextResponse.json({ error: 'Valid student_id required' }, { status: 400 });
  }
  if (!title || title.trim().length < 2) {
    return NextResponse.json({ error: 'Title required' }, { status: 400 });
  }

  // Verify the student belongs to this principal's school (defense in depth on top of RLS).
  const { data: student } = await supabase
    .from('students')
    .select('id, school_id')
    .eq('id', student_id)
    .eq('school_id', profile.school_id)
    .maybeSingle();

  if (!student) return NextResponse.json({ error: 'Student not found' }, { status: 404 });

  const { data: record, error } = await supabase
    .from('behavior_records')
    .insert({
      school_id: profile.school_id,
      student_id,
      recorded_by: profile.id,
      behavior_type: 'positive',
      category: category || 'honorable',
      severity: severity || 'low',
      title: title.trim(),
      description: description?.trim() || null,
      occurred_at: occurred_at || new Date().toISOString(),
      is_honorable: true,
      honorable_notes: honorable_notes?.trim() || null,
      honorable_marked_by: profile.id,
      honorable_marked_at: new Date().toISOString(),
    })
    .select(`
      *,
      students!inner ( id, full_name_ar, full_name_en, student_number, grades(name), sections(name) )
    `)
    .single();

  if (error) {
    console.error('Honorable insert error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ record }, { status: 201 });
}

/** List honorable behavior records (school-wide) — most-recent first. */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { profile, status } = await getPrincipalProfile(supabase);
  if (!profile) return NextResponse.json({ error: 'Forbidden' }, { status });

  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get('student_id');
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10) || 50, 200);

  let q = supabase
    .from('behavior_records')
    .select(`
      id, occurred_at, title, description, category, severity, honorable_notes,
      honorable_marked_at, behavior_type, is_honorable, academic_year_id,
      students!inner ( id, full_name_ar, full_name_en, student_number, grades(name), sections(name) ),
      profiles!behavior_records_recorded_by_fkey ( id, full_name_ar, full_name_en )
    `)
    .eq('school_id', profile.school_id)
    .eq('is_honorable', true)
    .order('occurred_at', { ascending: false })
    .limit(limit);

  if (studentId && UUID_RE.test(studentId)) q = q.eq('student_id', studentId);

  const { data, error } = await q;
  if (error) {
    console.error('Honorable list error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ records: data || [] });
}

/** Toggle honorable on an existing behavior record. */
export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const { profile, status } = await getPrincipalProfile(supabase);
  if (!profile) return NextResponse.json({ error: 'Forbidden' }, { status });

  const { id, is_honorable, honorable_notes } = await request.json().catch(() => ({} as any));
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json({ error: 'Valid id required' }, { status: 400 });
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof is_honorable === 'boolean') {
    patch.is_honorable = is_honorable;
    patch.honorable_marked_by = is_honorable ? profile.id : null;
    patch.honorable_marked_at = is_honorable ? new Date().toISOString() : null;
    if (is_honorable) patch.behavior_type = 'positive';
  }
  if (typeof honorable_notes === 'string') patch.honorable_notes = honorable_notes.trim() || null;

  const { data, error } = await supabase
    .from('behavior_records')
    .update(patch)
    .eq('id', id)
    .eq('school_id', profile.school_id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ record: data });
}
