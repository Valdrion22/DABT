import { redirect } from 'next/navigation';
import { AnalyticsClient } from './analytics-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

export const metadata = {
  title: 'Analytics | DABT',
  description: 'School analytics and insights',
};

const ALLOWED_ROLES: UserRole[] = ['principal', 'vice_principal', 'admin'];

export default async function AnalyticsPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const role = profile.active_role || profile.roles[0] || 'principal';

  return (
    <AnalyticsClient
      schoolId={profile.school_id}
      userRole={role}
      userName={profile.full_name_en || profile.full_name_ar || 'User'}
      userNameAr={profile.full_name_ar || profile.full_name_en || 'المستخدم'}
    />
  );
}
