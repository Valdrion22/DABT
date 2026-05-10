import { redirect } from 'next/navigation';
import { LiveMovementClient } from '@/app/dashboard/principal/live-movement/live-movement-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['principal', 'vice_principal', 'admin'];

export default async function LiveMovementPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const role = profile.active_role || profile.roles[0] || 'principal';

  return (
    <LiveMovementClient
      schoolId={profile.school_id}
      userId={profile.id}
      userRole={role}
    />
  );
}
