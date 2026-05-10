import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { BehaviorClient } from './behavior-client';
import BehaviorLoading from './loading';
import { BEHAVIOR_ROLES } from '@/lib/supabase/rls';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';

async function BehaviorData() {
  // Check authentication first
  const authClient = await createClient();
  const supabase = createServiceClient();
  const { data: { user }, error: authError } = await authClient.auth.getUser();
  
  if (authError || !user) {
    redirect('/login');
  }

  // Get user's school ID and roles. Use maybeSingle and consult profile_roles
  // so users without an active_role set still get evaluated against their granted roles.
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id, active_role, profile_roles(role)')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!profile?.school_id) {
    redirect('/login');
  }

  const metadataRole =
    (user.user_metadata?.role as UserRole | undefined) ||
    (user.app_metadata?.role as UserRole | undefined);

  const grantedRoles: UserRole[] = Array.from(
    new Set([
      ...(profile.active_role ? [profile.active_role as UserRole] : []),
      ...((profile.profile_roles || []).map((r: { role: string }) => r.role as UserRole)),
      ...(metadataRole ? [metadataRole] : []),
    ])
  );

  const hasBehaviorAccess = grantedRoles.some((r) => BEHAVIOR_ROLES.includes(r));
  if (!hasBehaviorAccess) {
    console.warn('[behavior] access denied', {
      userId: user.id,
      activeRole: profile.active_role,
      profileRoles: profile.profile_roles,
      metadataRole,
    });
    redirect('/dashboard');
  }

  const schoolId = profile.school_id;
  
  // Fetch behavior incidents and students using optimized schema
  const [incidentsResult, studentsResult] = await Promise.all([
    supabase
      .from('behavior_records')
      .select(`
        id,
        student_id,
        behavior_type,
        category,
        severity,
        title,
        description,
        occurred_at,
        created_at,
        students!inner (
          id,
          full_name_en,
          full_name_ar,
          student_number,
          photo_url,
          grades!inner(name),
          classes!inner(name),
          sections!inner(name)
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
      .select(`
        id,
        student_number,
        full_name_ar,
        full_name_en,
        photo_url,
        is_active,
        grades!inner(id, name),
        classes!inner(id, name),
        sections!inner(id, name)
      `)
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('full_name_ar')
  ]);

  // Transform students to include grade/section names
  const students = (studentsResult.data || []).map((student: any) => ({
    ...student,
    grade: student.grades?.name || '',
    section: student.sections?.name || '',
    class: student.classes?.name || '',
  }));

  const incidents = incidentsResult.data || [];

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
