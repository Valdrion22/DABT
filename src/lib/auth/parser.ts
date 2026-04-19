import type { User, Session } from '@supabase/supabase-js';
import type { TypedSupabaseClient } from '@/lib/supabase/client';
import type { AuthUser } from './types';
import { logger } from '@/lib/utils/logger';

export async function parseUser(
  supabase: TypedSupabaseClient,
  authUser: User | null,
  authSession: Session | null
): Promise<AuthUser | null> {
  if (!authUser || !authSession) return null;

  try {
    const { data: userData, error } = await supabase
      .from('users')
      .select('role, school_id, person_id, full_name_ar, full_name_en')
      .eq('id', authUser.id)
      .single<{
        role: string;
        school_id: string;
        person_id: number;
        full_name_ar: string;
        full_name_en: string | null;
      }>();

    if (error || !userData) {
      console.warn('Using session metadata:', error?.message);
      return parseFromMetadata(authUser, authSession);
    }

    return parseFromDatabase(authUser, authSession, userData);
  } catch (error) {
    logger.error('Error parsing user:', error);
    return null;
  }
}

function parseFromMetadata(authUser: User, authSession: Session): AuthUser {
  const claims = authSession.user.user_metadata;
  const appMetadata = authSession.user.app_metadata;

  return {
    id: authUser.id,
    email: authUser.email,
    phone: authUser.phone,
    role: claims?.role || appMetadata?.role || 'teacher',
    schoolId: claims?.school_id || appMetadata?.school_id,
    personId: claims?.person_id || appMetadata?.person_id || 0,
    fullNameAr: claims?.full_name_ar || 'مستخدم',
    fullNameEn: claims?.full_name_en,
    schoolNameAr: claims?.school_name_ar,
    schoolNameEn: claims?.school_name_en,
    avatarUrl: authUser.user_metadata?.avatar_url,
  };
}

function parseFromDatabase(
  authUser: User,
  authSession: Session,
  userData: {
    role: string;
    school_id: string;
    person_id: number;
    full_name_ar: string;
    full_name_en: string | null;
  }
): AuthUser {
  // For teachers, use auth UUID as personId (matches class_sessions.teacher_id)
  const personId = userData.role === 'teacher' ? authUser.id : userData.person_id || 0;

  return {
    id: authUser.id,
    email: authUser.email,
    phone: authUser.phone,
    role: userData.role,
    schoolId: userData.school_id,
    personId,
    fullNameAr: userData.full_name_ar || 'مستخدم',
    fullNameEn: userData.full_name_en || undefined,
    schoolNameAr: authSession.user.user_metadata?.school_name_ar,
    schoolNameEn: authSession.user.user_metadata?.school_name_en,
    avatarUrl: authUser.user_metadata?.avatar_url,
  };
}
