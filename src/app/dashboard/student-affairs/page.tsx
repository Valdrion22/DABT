import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { StudentAffairsDashboard } from './student-affairs-client';

export default async function StudentAffairsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role, full_name_ar, full_name_en')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData) redirect('/login');
  
  // Check if user has student affairs access
  const allowedRoles = ['student_affairs', 'principal', 'admin'];
  if (!allowedRoles.includes(userData.role)) {
    redirect('/dashboard');
  }
  
  return (
    <StudentAffairsDashboard
      userName={userData.full_name_en || 'User'}
      userNameAr={userData.full_name_ar || 'المستخدم'}
      schoolId={userData.school_id}
      userId={user.id}
      role={userData.role}
    />
  );
}