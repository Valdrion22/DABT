import { redirect } from 'next/navigation';
import { GenerateTokensClient } from './generate-tokens-client';
import { requireServerUserProfile, hasDashboardRole } from '@/lib/auth/server-profile';
import type { UserRole } from '@/types/role.types';

const ALLOWED_ROLES: UserRole[] = ['principal', 'admin'];

export default async function GenerateTokensPage() {
  const { profile } = await requireServerUserProfile();

  if (!profile.is_active || !profile.school_id) {
    redirect('/login');
  }

  if (!hasDashboardRole(profile, ALLOWED_ROLES)) {
    redirect('/dashboard');
  }

  return <GenerateTokensClient />;
}
