import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import type { UserRole } from '@/types/role.types';

export interface ServerProfile {
  id: string;
  auth_user_id: string | null;
  email: string | null;
  school_id: string | null;
  active_role: UserRole | null;
  roles: UserRole[];
  full_name_ar: string | null;
  full_name_en: string | null;
  is_active: boolean | null;
}

export interface ServerUserProfile {
  user: User;
  profile: ServerProfile;
}

export async function requireServerUserProfile(): Promise<ServerUserProfile> {
  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = createServiceClient();
  let { data: profile } = await supabase
    .from('profiles')
    .select('id, auth_user_id, email, school_id, active_role, full_name_ar, full_name_en, is_active, profile_roles(role)')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!profile && user.email) {
    const { data: byEmail } = await supabase
      .from('profiles')
      .select('id, auth_user_id, email, school_id, active_role, full_name_ar, full_name_en, is_active, profile_roles(role)')
      .eq('email', user.email.trim().toLowerCase())
      .maybeSingle();
    profile = byEmail;
  }

  if (!profile) {
    redirect('/login');
  }

  const metadataRole =
    (user.user_metadata?.role as UserRole | undefined) ||
    (user.app_metadata?.role as UserRole | undefined);

  const roles = Array.from(
    new Set([
      ...(profile.active_role ? [profile.active_role as UserRole] : []),
      ...((profile.profile_roles || []).map((r: { role: string }) => r.role as UserRole)),
      ...(metadataRole ? [metadataRole] : []),
    ])
  );

  return {
    user,
    profile: {
      id: profile.id,
      auth_user_id: profile.auth_user_id,
      email: profile.email,
      school_id: profile.school_id,
      active_role: (profile.active_role as UserRole | null) ?? null,
      roles,
      full_name_ar: profile.full_name_ar,
      full_name_en: profile.full_name_en,
      is_active: profile.is_active,
    },
  };
}

export function hasDashboardRole(profile: ServerProfile, allowedRoles: readonly UserRole[]): boolean {
  return profile.roles.some((role) => allowedRoles.includes(role));
}
