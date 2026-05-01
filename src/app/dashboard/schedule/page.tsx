import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ScheduleManagementClient } from '@/app/dashboard/principal/schedule/schedule-management-client';

export default async function ScheduleManagementPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role, id, full_name_ar, full_name_en')
    .eq('id', user.id)
    .single();

  if (!userData || !userData.school_id) redirect('/login');

  if (
    userData.role !== 'principal' &&
    userData.role !== 'assistant_principal' &&
    userData.role !== 'vice_principal'
  ) {
    redirect('/dashboard');
  }

  return (
    <ScheduleManagementClient
      schoolId={userData.school_id}
      userId={userData.id}
      userRole={userData.role}
      userName={userData.full_name_en}
      userNameAr={userData.full_name_ar}
    />
  );
}
