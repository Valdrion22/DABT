import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { SupportClient } from './support-client';

export const metadata = {
  title: 'Help & Support | DABT',
  description: 'Get help and support for DABT system',
};

export default async function SupportPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get user data
  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role, full_name_ar, full_name_en')
    .eq('id', user.id)
    .single();

  if (!userData) {
    redirect('/login');
  }

  return (
    <SupportClient
      userRole={userData.role}
      userName={userData.full_name_en}
      userNameAr={userData.full_name_ar}
    />
  );
}
