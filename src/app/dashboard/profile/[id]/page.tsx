import { redirect } from 'next/navigation';
import {
  getCurrentUserContext,
  getHealthCardsForStudent,
} from '@/lib/api/server/queries/student-affairs';
import { createClient } from '@/lib/supabase/server';
import { StudentProfileClient } from './student-profile-client';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

const ALLOWED_ROLES = new Set([
  'student_affairs',
  'principal',
  'vice_principal',
  'admin',
  'teacher',
]);

export default async function StudentProfilePage({ params }: PageProps) {
  const ctx = await getCurrentUserContext();
  if (!ctx) redirect('/login');
  if (!ALLOWED_ROLES.has(ctx.role)) redirect('/dashboard');

  const studentId = parseInt(params.id, 10);
  if (Number.isNaN(studentId)) redirect('/dashboard');

  const supabase = await createClient();
  const { data: student } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .eq('school_id', ctx.schoolId)
    .single();

  if (!student) redirect('/dashboard');

  // Teacher scope: only their classes
  if (ctx.role === 'teacher' || (ctx.role as string) === 'yard_supervisor') {
    const studentClassId = (student as any).class_id as string | null | undefined;
    if (!studentClassId) redirect('/dashboard');
    const { data: cls } = await supabase
      .from('classes')
      .select('id, teacher_id')
      .eq('id', studentClassId)
      .single();
    if (!cls || cls.teacher_id !== ctx.userId) redirect('/dashboard');
  }

  const healthCards = await getHealthCardsForStudent(ctx.schoolId, studentId);

  return (
    <StudentProfileClient
      student={student as any}
      healthCards={healthCards}
      role={ctx.role}
    />
  );
}
