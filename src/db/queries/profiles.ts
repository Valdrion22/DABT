/**
 * Profile queries for the new schema
 * Replaces old users table queries
 */

import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type ProfileRole = Database['public']['Tables']['profile_roles']['Row'];

export interface ProfileWithRoles extends Profile {
  profile_roles: ProfileRole[];
}

/**
 * Get profile by auth user ID
 */
export async function getProfileByAuthId(authUserId: string): Promise<ProfileWithRoles | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*, profile_roles(*)')
    .eq('auth_user_id', authUserId)
    .eq('is_active', true)
    .single();
  
  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  
  return data as ProfileWithRoles;
}

/**
 * Get profile by ID
 */
export async function getProfileById(profileId: string): Promise<ProfileWithRoles | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*, profile_roles(*)')
    .eq('id', profileId)
    .eq('is_active', true)
    .single();
  
  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  
  return data as ProfileWithRoles;
}

/**
 * Get all profiles for a school
 */
export async function getSchoolProfiles(schoolId: string): Promise<ProfileWithRoles[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*, profile_roles(*)')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .order('full_name_ar');
  
  if (error) {
    console.error('Error fetching school profiles:', error);
    return [];
  }
  
  return (data as ProfileWithRoles[]) || [];
}

/**
 * Get profiles by role
 */
export async function getProfilesByRole(
  schoolId: string,
  role: Database['public']['Enums']['user_role']
): Promise<ProfileWithRoles[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      profile_roles!inner(*)
    `)
    .eq('school_id', schoolId)
    .eq('profile_roles.role', role)
    .eq('is_active', true)
    .order('full_name_ar');
  
  if (error) {
    console.error('Error fetching profiles by role:', error);
    return [];
  }
  
  return (data as ProfileWithRoles[]) || [];
}

/**
 * Get teacher profiles (convenience function)
 */
export async function getTeacherProfiles(schoolId: string): Promise<ProfileWithRoles[]> {
  return getProfilesByRole(schoolId, 'teacher');
}

/**
 * Check if profile has role
 */
export async function profileHasRole(
  profileId: string,
  role: Database['public']['Enums']['user_role']
): Promise<boolean> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('profile_roles')
    .select('id')
    .eq('profile_id', profileId)
    .eq('active_role', role)
    .limit(1);
  
  if (error) {
    console.error('Error checking profile role:', error);
    return false;
  }
  
  return (data?.length ?? 0) > 0;
}
