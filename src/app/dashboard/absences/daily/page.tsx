import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DailyAbsencesClient } from './daily-absences-client';
import { getAttendanceByFilters } from '@/lib/api/server/queries/attendance-officer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DailyAbsencesPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; grade?: string; section?: string; status?: string }>;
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

  // Fetch initial data based on filters
  const filters = {
    date: params.date || new Date().toISOString().split('T')[0],
    grade: params.grade,
    section: params.section,
    status: params.status,
  };

  const absencesResult = await getAttendanceByFilters(filters);

  return (
    <DailyAbsencesClient
      schoolId={userData.school_id}
      userId={user.id}
      initialAbsences={absencesResult.data || []}
      initialFilters={filters}
    />
  );
}
