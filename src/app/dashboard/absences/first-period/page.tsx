import { redirect } from 'next/navigation';
import { FirstPeriodClient } from './first-period-client';
import { getFirstPeriodAbsences } from '@/lib/api/server/queries/attendance-officer';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALLOWED_ROLES: UserRole[] = ['attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function FirstPeriodPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; grade?: string; section?: string }>;
}) {
  const { user, profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const params = await searchParams;
  const date = params.date || new Date().toISOString().split('T')[0];
  const firstPeriodResult = await getFirstPeriodAbsences();

  return (
    <FirstPeriodClient
      schoolId={profile.school_id}
      userId={user.id}
      initialData={firstPeriodResult.data || []}
      lateThreshold={5}
      initialDate={date}
    />
  );
}
