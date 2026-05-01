import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AttendanceOverviewClient } from './attendance-overview-client';

export default async function AttendanceOverviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role, id')
    .eq('id', user.id)
    .single();

  if (!userData || !userData.school_id) redirect('/login');
  
  if (userData.role !== 'principal' && userData.role !== 'assistant_principal') {
    redirect('/dashboard');
  }

  return (
    <AttendanceOverviewClient
      schoolId={userData.school_id}
      userId={userData.id}
      userRole={userData.role}
    />
  );
}
