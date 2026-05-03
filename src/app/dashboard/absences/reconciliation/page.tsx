import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ReconciliationClient } from './reconciliation-client';

export const dynamic = 'force-dynamic';

export default async function ReconciliationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single() as { 
      data: { 
        role: string; 
        school_id: string | null; 
      } | null 
    };
  
  if (!userData || userData.role !== 'attendance_officer' || !userData.school_id) {
    redirect('/dashboard');
  }
  
  return <ReconciliationClient schoolId={userData.school_id} />;
}
