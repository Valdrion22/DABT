import { redirect } from 'next/navigation';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import { PrincipalDashboardClient } from './principal-dashboard-client';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['principal', 'vice_principal', 'admin'];

export default async function PrincipalDashboardPage() {
  const { user, profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  return (
    <PrincipalDashboardClient
      userName={profile.full_name_en || user.email?.split('@')[0] || 'Principal'}
      userNameAr={profile.full_name_ar || profile.full_name_en || 'المدير'}
      schoolId={profile.school_id}
    />
  );
}
