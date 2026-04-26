import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DailyAbsencesClient } from './daily-absences-client';
import { getAttendanceByFilters } from '@/lib/api/server/queries/attendance-officer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DailyAbsencesPage({
  searchParams,
}: {
  searchParams: { date?: string; grade?: string; section?: string; status?: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('role, school_id, full_name_ar, full_name_en')
    .eq('id', user.id)
    .single() as { data: { role: string; school_id: string | null; full_name_ar?: string; full_name_en?: string } | null };

  if (!userData || userData.role !== 'attendance_officer' || !userData.school_id) {
    redirect('/dashboard');
  }

  // Fetch initial data based on filters
  const filters = {
    date: searchParams.date || new Date().toISOString().split('T')[0],
    grade: searchParams.grade,
    section: searchParams.section,
    status: searchParams.status,
  };

  const absencesResult = await getAttendanceByFilters(filters);

  return (
    <DailyAbsencesClient 
      schoolId={userData.school_id}
      initialAbsences={absencesResult.data || []}
      initialFilters={filters}
    />
  );
}
