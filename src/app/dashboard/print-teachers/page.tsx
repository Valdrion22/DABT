import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PrintTeachersClient } from './print-teachers-client';

export default async function PrintTeachersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role, full_name_ar')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData) redirect('/login');
  
  // Only principal/admin can access
  if (!['principal', 'admin'].includes(userData.role)) {
    redirect('/dashboard');
  }
  
  return <PrintTeachersClient schoolId={userData.school_id} />;
}
