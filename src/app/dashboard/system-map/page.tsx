import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { SystemMapClient } from './system-map-client';

export default async function SystemMapPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }
  
  return <SystemMapClient />;
}
