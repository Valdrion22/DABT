import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { StudentAffairsDashboard } from './student-affairs-client';

export default async function StudentAffairsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role, full_name_en, full_name_ar')
    .eq('id', user.id)
    .single() as { data: { school_id: string; role: string; full_name_en: string; full_name_ar: string } | null };

  if (!userData || userData.role !== 'student_affairs') {
    redirect('/dashboard');
  }

  return (
    <StudentAffairsDashboard
      userName={userData.full_name_en || user.email?.split('@')[0] || 'User'}
      userNameAr={userData.full_name_ar || userData.full_name_en || 'المستخدم'}
      schoolId={userData.school_id || ''}
    />
  );
}
