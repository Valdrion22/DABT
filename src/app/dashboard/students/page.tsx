import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { StudentsClient } from './students-client';
import StudentsLoading from './loading';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';

async function StudentsData() {
  const authClient = await createClient();
  const supabase = createServiceClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id, active_role, profile_roles(role)')
    .eq('auth_user_id', user.id)
    .maybeSingle();
  if (!profile?.school_id) redirect('/login');

  const metadataRole =
    (user.user_metadata?.role as UserRole | undefined) ||
    (user.app_metadata?.role as UserRole | undefined);

  const grantedRoles: UserRole[] = [
    ...(profile.active_role ? [profile.active_role as UserRole] : []),
    ...((profile.profile_roles || []).map((r: { role: string }) => r.role as UserRole)),
    ...(metadataRole ? [metadataRole] : []),
  ];

  const isTeacher = grantedRoles.includes('teacher') || grantedRoles.includes('yard_supervisor');

  let query = supabase
    .from('students')
    .select(`
      id,
      school_id,
      student_number,
      full_name_ar,
      full_name_en,
      grade_id,
      class_id,
      section_id,
      is_active,
      grades(name),
      classes(name),
      sections(name)
    `)
    .eq('school_id', profile.school_id)
    .eq('is_active', true);

  if (isTeacher) {
    const { data: schedules } = await supabase
      .from('teacher_schedules')
      .select('class_id, section_id')
      .eq('teacher_profile_id', profile.id)
      .eq('school_id', profile.school_id)
      .eq('is_active', true);

    const schedulePairs = Array.from(
      new Map(
        (schedules || [])
          .filter((s: any) => s.class_id && s.section_id)
          .map((s: any) => [`${s.class_id}:${s.section_id}`, s])
      ).values()
    ) as Array<{ class_id: string; section_id: string }>;

    if (schedulePairs.length === 0) {
      return <StudentsClient students={[]} />;
    }

    query = query.or(
      schedulePairs
        .map((s) => `and(class_id.eq.${s.class_id},section_id.eq.${s.section_id})`)
        .join(',')
    );
  }

  const { data: students, error } = await query.order('full_name_ar', { ascending: true });

  if (error) {
    console.error('[students] failed to fetch students', error);
    return <StudentsClient students={[]} />;
  }

  const normalizedStudents = (students || []).map((student: any) => ({
    ...student,
    grade: student.grades?.name ?? student.classes?.name ?? '',
    section: student.sections?.name ?? '',
    student_id_number: student.student_number,
    risk_score: student.risk_score ?? 0,
  }));

  return <StudentsClient students={normalizedStudents as any} />;
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<StudentsLoading />}>
      <StudentsData />
    </Suspense>
  );
}
