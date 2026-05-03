import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AttendanceReviewClient } from './attendance-review-client';

export default async function AttendanceReviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role, full_name_ar')
    .eq('id', user.id)
    .single();

  if (!userData) redirect('/login');

  // Only allow teachers, absence_officer, and principals
  const allowedRoles = ['teacher', 'absence_officer', 'principal', 'admin'];
  if (!allowedRoles.includes(userData.role)) {
    redirect('/dashboard');
  }

  return (
    <AttendanceReviewClient
      schoolId={userData.school_id}
      userRole={userData.role}
      userName={userData.full_name_ar}
    />
  );
}
