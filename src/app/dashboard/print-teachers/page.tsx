import { redirect } from 'next/navigation';
import { PrintTeachersClient } from './print-teachers-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['principal', 'vice_principal', 'admin'];

export default async function PrintTeachersPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  return <PrintTeachersClient schoolId={profile.school_id} />;
}
