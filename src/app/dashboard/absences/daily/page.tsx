import { redirect } from 'next/navigation';
import { DailyAbsencesClient } from './daily-absences-client';
import { getAttendanceByFilters } from '@/lib/api/server/queries/attendance-officer';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALLOWED_ROLES: UserRole[] = ['attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function DailyAbsencesPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; grade?: string; section?: string; status?: string }>;
}) {
  const { user, profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const params = await searchParams;
  const filters = {
    date: params.date || new Date().toISOString().split('T')[0],
    grade: params.grade,
    section: params.section,
    status: params.status,
  };

  const absencesResult = await getAttendanceByFilters(filters);

  return (
    <DailyAbsencesClient
      schoolId={profile.school_id}
      userId={user.id}
      initialAbsences={absencesResult.data || []}
      initialFilters={filters}
    />
  );
}
