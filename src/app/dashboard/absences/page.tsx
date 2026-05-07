import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AbsencesOverviewClient } from './absences-overview-client';
import { 
  getAttendanceOfficerDashboard,
  getTeacherScanStatus,
  getGradeAttendanceRates,
  getFirstPeriodAbsences
} from '@/lib/api/server/queries/attendance-officer';

export default async function AbsencesOverviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: userData } = await supabase
    .from('profiles')
    .select('role:active_role, school_id, full_name_ar, full_name_en, is_active')
    .eq('auth_user_id', user.id)
    .single() as { 
      data: { 
        role: string; 
        school_id: string | null; 
        full_name_ar?: string; 
        full_name_en?: string;
        is_active: boolean;
      } | null 
    };

  if (!userData || !userData.is_active) {
    redirect('/dashboard');
  }

  if (userData.role !== 'attendance_officer') {
    redirect('/dashboard');
  }

  if (!userData.school_id) {
    redirect('/dashboard');
  }

  // Fetch all data server-side in parallel
  const [dashboardResult, teacherScanResult, gradeRatesResult, firstPeriodResult] = await Promise.all([
    getAttendanceOfficerDashboard(),
    getTeacherScanStatus(),
    getGradeAttendanceRates(),
    getFirstPeriodAbsences(),
  ]);

  return (
    <AbsencesOverviewClient 
      schoolId={userData.school_id}
      userName={userData.full_name_ar || userData.full_name_en || 'Attendance Officer'}
      initialStats={dashboardResult.data}
      teacherScans={teacherScanResult.data}
      gradeRates={gradeRatesResult.data}
      firstPeriodAbsences={firstPeriodResult.data}
    />
  );
}
