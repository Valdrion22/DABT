import { redirect } from 'next/navigation';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import { StudentAffairsDashboard } from './student-affairs-client';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['student_affairs', 'principal', 'vice_principal', 'admin'];

export default async function StudentAffairsPage() {
  const { user, profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  return (
    <StudentAffairsDashboard
      userName={profile.full_name_en || 'User'}
      userNameAr={profile.full_name_ar || 'المستخدم'}
      schoolId={profile.school_id}
      userId={user.id}
      role={profile.active_role || profile.roles[0] || 'student_affairs'}
    />
  );
}
