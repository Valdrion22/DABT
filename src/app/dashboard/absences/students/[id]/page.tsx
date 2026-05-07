import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { isAttendanceOfficerRole } from '@/lib/attendance/attendance-officer-policy';
import { getStudentAbsenceProfile } from '@/lib/api/server/queries/attendance-officer';
import { StudentAbsenceProfileClient } from './student-absence-profile-client';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function StudentAbsenceProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const studentId = Number(id);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('role:active_role, school_id')
    .eq('auth_user_id', user.id)
    .single() as { data: { role: string; school_id: string | null } | null };

  if (!userData || !isAttendanceOfficerRole(userData.role) || !userData.school_id || !Number.isFinite(studentId)) {
    redirect('/dashboard');
  }

  const profileResult = await getStudentAbsenceProfile(studentId);

  if (!profileResult.data) {
    redirect('/dashboard/absences/students');
  }

  return <StudentAbsenceProfileClient profile={{ ...profileResult.data, periodRecords: [], auditLog: [] } as any} />;
}

