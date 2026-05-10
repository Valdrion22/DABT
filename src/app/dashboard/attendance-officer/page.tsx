import { redirect } from 'next/navigation';
import { AttendanceOfficerDashboard } from '@/features/attendance-officer/components/attendance-officer-dashboard';
import {
  getAttendanceOfficerDashboard,
  getTeacherScanStatus,
  getGradeAttendanceRates,
} from '@/lib/api/server/queries/attendance-officer';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';
export const revalidate = 60; // Cache for 60s

const ALLOWED_ROLES: UserRole[] = ['attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function AttendanceOfficerPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const [dashboardResult, teacherScansResult, gradeRatesResult] = await Promise.all([
    getAttendanceOfficerDashboard(),
    getTeacherScanStatus(),
    getGradeAttendanceRates(),
  ]);

  return (
    <AttendanceOfficerDashboard
      schoolId={profile.school_id}
      userName={profile.full_name_ar || profile.full_name_en || 'Attendance Officer'}
      initialStats={dashboardResult.data}
      teacherScans={teacherScansResult.data}
      gradeRates={gradeRatesResult.data}
    />
  );
}
