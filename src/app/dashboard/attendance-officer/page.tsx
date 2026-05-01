import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AttendanceOfficerDashboard } from '@/features/attendance-officer/components/attendance-officer-dashboard';
import {
  getAttendanceOfficerDashboard,
  getTeacherScanStatus,
  getGradeAttendanceRates,
} from '@/lib/api/server/queries/attendance-officer';
import { isAttendanceOfficerRole } from '@/lib/attendance/attendance-officer-policy';

export const dynamic = 'force-dynamic';
export const revalidate = 60; // Cache for 60s

export default async function AttendanceOfficerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('users')
    .select('role, school_id, full_name_ar, full_name_en, is_active')
    .eq('id', user.id)
    .single();

  if (!userData?.is_active || !userData.school_id || !isAttendanceOfficerRole(userData.role)) {
    redirect('/dashboard');
  }

  // Pass minimal data, let client fetch via React Query with caching
  return (
    <AttendanceOfficerDashboard
      schoolId={userData.school_id}
      userName={userData.full_name_ar || userData.full_name_en || 'Attendance Officer'}
      initialStats={null}
      teacherScans={null}
      gradeRates={null}
    />
  );
}
