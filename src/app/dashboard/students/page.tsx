import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getStudents } from '@/queries/students';
import { getStudentsForRole } from '@/lib/api/server/queries/student-affairs';
import { StudentsClient } from './students-client';
import StudentsLoading from './loading';

export const dynamic = 'force-dynamic';

async function StudentsData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  if (!userData) redirect('/login');

  const role = userData.role as string;

  if (role === 'teacher' || role === 'yard_supervisor') {
    const students = await getStudentsForRole({
      userId: user.id,
      schoolId: userData.school_id,
      role,
    });
    return <StudentsClient students={students as any} />;
  }

  const { data: students } = await getStudents();
  return <StudentsClient students={(students as any) || []} />;
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<StudentsLoading />}>
      <StudentsData />
    </Suspense>
  );
}
