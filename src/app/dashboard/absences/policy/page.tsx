import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PolicyViewClient } from './policy-view-client';

export const dynamic = 'force-dynamic';

export default async function PolicyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single() as { 
      data: { 
        role: string; 
        school_id: string | null; 
      } | null 
    };
  
  if (!userData || userData.role !== 'attendance_officer' || !userData.school_id) {
    redirect('/dashboard');
  }
  
  return <PolicyViewClient schoolId={userData.school_id} />;
}
