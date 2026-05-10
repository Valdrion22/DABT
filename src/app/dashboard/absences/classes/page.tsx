import { redirect } from 'next/navigation';
import { ClassesViewClient } from './classes-view-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

export const dynamic = 'force-dynamic';

const ALLOWED_ROLES: UserRole[] = ['attendance_officer', 'principal', 'vice_principal', 'admin'];

export default async function ClassesPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  return <ClassesViewClient schoolId={profile.school_id} />;
}
