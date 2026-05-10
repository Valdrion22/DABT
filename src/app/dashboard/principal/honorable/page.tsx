import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { HonorableClient } from './honorable-client';

export const dynamic = 'force-dynamic';

async function HonorableData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id, active_role, full_name_ar, full_name_en, profile_roles(role)')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!profile?.school_id) redirect('/auth/login');

  const granted = [
    ...(profile.active_role ? [profile.active_role] : []),
    ...((profile.profile_roles || []).map((r: any) => r.role)),
  ];
  const allowed = ['principal', 'vice_principal', 'admin'];
  if (!granted.some((r) => allowed.includes(r))) redirect('/dashboard');

  const [studentsRes, recordsRes] = await Promise.all([
    supabase
      .from('students')
      .select('id, full_name_ar, full_name_en, student_number, grades(name), sections(name)')
      .eq('school_id', profile.school_id)
      .eq('is_active', true)
      .order('full_name_ar')
      .limit(2000),
    supabase
      .from('behavior_records')
      .select(`
        id, occurred_at, title, description, category, severity, honorable_notes,
        honorable_marked_at, is_honorable,
        students!inner ( id, full_name_ar, full_name_en, student_number, grades(name), sections(name) ),
        profiles!behavior_records_recorded_by_fkey ( id, full_name_ar, full_name_en )
      `)
      .eq('school_id', profile.school_id)
      .eq('is_honorable', true)
      .order('occurred_at', { ascending: false })
      .limit(50),
  ]);

  return (
    <HonorableClient
      students={(studentsRes.data || []) as any}
      initialRecords={(recordsRes.data || []) as any}
      principalName={profile.full_name_ar || profile.full_name_en || 'Principal'}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400">Loading…</div>}>
      <HonorableData />
    </Suspense>
  );
}
