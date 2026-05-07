import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AnalyticsClient } from './analytics-client';

export const metadata = {
  title: 'Analytics | DABT',
  description: 'School analytics and insights',
};

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get user data
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role, full_name_ar, full_name_en')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData) {
    redirect('/login');
  }

  // Only principal and vice_principal can access analytics
  if (!['principal', 'vice_principal', 'admin'].includes(userData.role)) {
    redirect('/dashboard');
  }

  return (
    <AnalyticsClient
      schoolId={userData.school_id}
      userRole={userData.role}
      userName={userData.full_name_en}
      userNameAr={userData.full_name_ar}
    />
  );
}
