import { redirect } from 'next/navigation';
import { AbsencesOverviewClient } from './absences-overview-client';
import {
  getAttendanceOfficerDashboard,
  getTeacherScanStatus,
  getGradeAttendanceRates,
  getFirstPeriodAbsences,
} from '@/lib/api/server/queries/attendance-officer';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function AbsencesOverviewPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const [dashboardResult, teacherScanResult, gradeRatesResult, firstPeriodResult] = await Promise.all([
    getAttendanceOfficerDashboard(),
    getTeacherScanStatus(),
    getGradeAttendanceRates(),
    getFirstPeriodAbsences(),
  ]);

  return (
    <AbsencesOverviewClient
      schoolId={profile.school_id}
      userName={profile.full_name_ar || profile.full_name_en || 'Attendance Officer'}
      initialStats={dashboardResult.data}
      teacherScans={teacherScanResult.data}
      gradeRates={gradeRatesResult.data}
      firstPeriodAbsences={firstPeriodResult.data}
    />
  );
}
