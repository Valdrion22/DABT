import { redirect } from 'next/navigation';
import { ScheduleManagementClient } from '@/app/dashboard/principal/schedule/schedule-management-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['principal', 'vice_principal', 'admin'];

export default async function ScheduleManagementPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const role = profile.active_role || profile.roles[0] || 'principal';

  return (
    <ScheduleManagementClient
      schoolId={profile.school_id}
      userId={profile.id}
      userRole={role}
      userName={profile.full_name_en || profile.full_name_ar || 'User'}
      userNameAr={profile.full_name_ar || profile.full_name_en || 'المستخدم'}
    />
  );
}
