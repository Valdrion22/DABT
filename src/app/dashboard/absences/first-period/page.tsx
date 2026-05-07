import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { FirstPeriodClient } from './first-period-client';
import { getFirstPeriodAbsences } from '@/lib/api/server/queries/attendance-officer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function FirstPeriodPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; grade?: string; section?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('role:active_role, school_id, full_name_ar, full_name_en')
    .eq('auth_user_id', user.id)
    .single() as { data: { role: string; school_id: string | null; full_name_ar?: string; full_name_en?: string } | null };

  if (!userData || userData.role !== 'attendance_officer' || !userData.school_id) {
    redirect('/dashboard');
  }

  // Await searchParams
  const params = await searchParams;

  // Fetch first period absences
  const date = params.date || new Date().toISOString().split('T')[0];
  const firstPeriodResult = await getFirstPeriodAbsences();
  
  // Get late policy
  const { data: latePolicy } = await supabase
    .from('late_policy')
    .select('late_count_threshold')
    .eq('school_id', userData.school_id)
    .maybeSingle() as { data: { late_count_threshold: number } | null };

  return (
    <FirstPeriodClient
      schoolId={userData.school_id}
      userId={user.id}
      initialData={firstPeriodResult.data || []}
      lateThreshold={latePolicy?.late_count_threshold || 5}
      initialDate={date}
    />
  );
}
