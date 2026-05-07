import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AuditLogClient } from './audit-log-client';

export const dynamic = 'force-dynamic';

export default async function AuditLogPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect('/login');
  
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData || userData.role !== 'attendance_officer') {
    redirect('/dashboard');
  }
  
  return <AuditLogClient schoolId={userData.school_id} />;
}
