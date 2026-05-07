import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { GenerateTokensClient } from './generate-tokens-client';

export default async function GenerateTokensPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData || !['principal', 'admin'].includes(userData.role)) {
    redirect('/dashboard');
  }
  
  return <GenerateTokensClient />;
}
