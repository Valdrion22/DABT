import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BehaviorClient } from './behavior-client';
import BehaviorLoading from './loading';

export const dynamic = 'force-dynamic';

async function BehaviorData() {
  // Check authentication first
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    redirect('/auth/login');
  }

  // Get user's school ID from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile?.school_id) {
    redirect('/auth/login');
  }

  const schoolId = profile.school_id;
  
  // Fetch behavior incidents and students using new schema
  const [incidentsResult, studentsResult] = await Promise.all([
    supabase
      .from('behavior_records')
      .select(`
        *,
        students!inner (
          id,
          full_name_en,
          full_name_ar,
          student_number,
          photo_url,
          grades(name),
          classes(name),
          sections(name)
        ),
        profiles!behavior_records_recorded_by_fkey (
          id,
          full_name_en,
          full_name_ar
        )
      `)
      .eq('school_id', schoolId)
      .order('occurred_at', { ascending: false })
      .limit(50),
    supabase
      .from('students')
      .select('*, grades(name), classes(name), sections(name)')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('full_name_ar')
  ]);

  const incidents = incidentsResult.data || [];
  const students = studentsResult.data || [];

  return (
    <BehaviorClient incidents={incidents as any || []} students={students as any || []} />
  );
}

export default function BehaviorPage() {
  return (
    <Suspense fallback={<BehaviorLoading />}>
      <BehaviorData />
    </Suspense>
  );
}
