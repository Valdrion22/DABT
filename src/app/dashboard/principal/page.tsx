import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PrincipalDashboardClient } from './principal-dashboard-client';

export default async function PrincipalDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, full_name_en, full_name_ar, role')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData) redirect('/login');
  if (userData.role !== 'principal' && userData.role !== 'vice_principal') {
    redirect('/dashboard');
  }
  
  return (
    <PrincipalDashboardClient
      userName={userData.full_name_en || user.email?.split('@')[0] || 'Principal'}
      userNameAr={userData.full_name_ar || userData.full_name_en || 'المدير'}
      schoolId={userData.school_id}
    />
  );
}
