import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { StudentsSearchClient } from './students-search-client';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function StudentsSearchPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('role:active_role, school_id')
    .eq('auth_user_id', user.id)
    .single() as { data: { role: string; school_id: string | null } | null };

  if (!userData || userData.role !== 'attendance_officer' || !userData.school_id) {
    redirect('/dashboard');
  }

  return <StudentsSearchClient schoolId={userData.school_id} userId={user.id} />;
}
