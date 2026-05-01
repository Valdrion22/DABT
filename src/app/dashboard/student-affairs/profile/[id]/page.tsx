import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { StudentProfileClient } from './student-profile-client';

export default async function StudentProfilePage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single();

  if (!userData || !['student_affairs', 'principal', 'admin'].includes(userData.role)) {
    redirect('/dashboard');
  }

  const studentId = parseInt(params.id);

  return <StudentProfileClient studentId={studentId} schoolId={userData.school_id} />;
}
