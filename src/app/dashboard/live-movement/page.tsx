import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { LiveMovementClient } from '@/app/dashboard/principal/live-movement/live-movement-client';

export default async function LiveMovementPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role, id')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData || !userData.school_id) redirect('/login');

  if (
    userData.role !== 'principal' &&
    userData.role !== 'vice_principal'
  ) {
    redirect('/dashboard');
  }

  return (
    <LiveMovementClient
      schoolId={userData.school_id}
      userId={userData.id}
      userRole={userData.role}
    />
  );
}
