import { redirect } from 'next/navigation';
import { StudentsSearchClient } from './students-search-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALLOWED_ROLES: UserRole[] = ['attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function StudentsSearchPage() {
  const { user, profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  return <StudentsSearchClient schoolId={profile.school_id} userId={user.id} />;
}
