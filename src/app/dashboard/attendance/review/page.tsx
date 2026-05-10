import { redirect } from 'next/navigation';
import { AttendanceReviewClient } from './attendance-review-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['teacher', 'attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function AttendanceReviewPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  const role = profile.active_role || profile.roles[0] || 'teacher';

  return (
    <AttendanceReviewClient
      schoolId={profile.school_id}
      userRole={role}
      userName={profile.full_name_ar || profile.full_name_en || 'User'}
    />
  );
}
