import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { HealthCardsClient } from './health-cards-client';

export default async function HealthCardsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single();
  
  if (!userData || userData.role !== 'principal') {
    redirect('/dashboard');
  }
  
  return <HealthCardsClient schoolId={userData.school_id} userId={user.id} />;
}
