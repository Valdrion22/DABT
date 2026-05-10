import type { User, Session } from '@supabase/supabase-js';
import type { TypedSupabaseClient } from '@/lib/supabase/client';
import type { AuthUser } from './types';
import { logger } from '@/lib/utils/logger';

// PERFORMANCE: Cache user data to avoid repeated database queries
const userCache = new Map<string, { data: AuthUser; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface UserRecord {
  role: string;
  roles?: string[] | null;
  active_role?: string | null;
  school_id: string;
  person_id: string | number;
  full_name_ar: string;
  full_name_en: string | null;
}

const QUERY_TIMEOUT = Symbol('parse-user-query-timeout');

export async function parseUser(
  supabase: TypedSupabaseClient,
  authUser: User | null,
  authSession: Session | null
): Promise<AuthUser | null> {
  if (!authUser || !authSession) {
    console.log('🔐 parseUser: No auth user or session');
    return null;
  }

  console.log('🔐 parseUser: Starting for user', authUser.id);
  console.log('🔐 parseUser: Session metadata:', {
    user_metadata: authSession.user.user_metadata,
    app_metadata: authSession.user.app_metadata,
  });

  // PERFORMANCE FIX: Check cache first
  const cached = userCache.get(authUser.id);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log('🔐 parseUser: Using cached data');
    return cached.data;
  }

  try {
    // PERFORMANCE FIX: Try metadata first (instant), then database
    const metadataUser = parseFromMetadata(authUser, authSession, false);
    
    // If metadata has the database profile id, use it immediately. Otherwise query
    // profiles so role dashboards get the profile-scoped ids required by schedules,
    // attendance, exits, and student-affairs APIs.
    if (metadataUser.schoolId && metadataUser.role && metadataUser.personId !== authUser.id) {
      console.log('🔐 parseUser: Using metadata (complete) - schoolId:', metadataUser.schoolId);
      userCache.set(authUser.id, { data: metadataUser, timestamp: Date.now() });
      return metadataUser;
    }

    console.log('🔐 parseUser: Metadata incomplete, querying database...');

    // Only query database if metadata is incomplete
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise<typeof QUERY_TIMEOUT>((resolve) => 
      setTimeout(() => {
        console.warn('⚠️ parseUser: Database query timeout (3s)');
        resolve(QUERY_TIMEOUT);
      }, 3000)
    );
    
    const dbPromise = resolveUserRecord(supabase, authUser);

    const result = await Promise.race([dbPromise, timeoutPromise]);
    
    if (result === QUERY_TIMEOUT) {
      console.warn('⚠️ parseUser: Database query timed out, using metadata fallback');
      userCache.set(authUser.id, { data: metadataUser, timestamp: Date.now() });
      return metadataUser;
    }

    if (!result) {
      console.warn('⚠️ parseUser: User record query returned no result, using metadata fallback');
      const fallbackUser = parseFromMetadata(authUser, authSession, true);
      userCache.set(authUser.id, { data: fallbackUser, timestamp: Date.now() });
      return fallbackUser;
    }

    const userData = result;

    if (!userData.school_id) {
      console.warn('⚠️ parseUser: User record missing school_id, using metadata fallback');
      const fallbackUser = parseFromMetadata(authUser, authSession, true);
      userCache.set(authUser.id, { data: fallbackUser, timestamp: Date.now() });
      return fallbackUser;
    }

    if (!userData.role) {
      console.warn('⚠️ parseUser: User record missing role, using metadata fallback');
      const fallbackUser = parseFromMetadata(authUser, authSession, true);
      userCache.set(authUser.id, { data: fallbackUser, timestamp: Date.now() });
      return fallbackUser;
    }

    console.log('✅ parseUser: Using database data - schoolId:', userData.school_id);
    const dbUser = parseFromDatabase(authUser, authSession, userData);
    userCache.set(authUser.id, { data: dbUser, timestamp: Date.now() });
    return dbUser;
  } catch (error) {
    logger.error('❌ parseUser: Error parsing user:', error);
    // Fallback to metadata
    const metadataUser = parseFromMetadata(authUser, authSession, true);
    userCache.set(authUser.id, { data: metadataUser, timestamp: Date.now() });
    return metadataUser;
  }
}

async function resolveUserRecord(
  supabase: TypedSupabaseClient,
  authUser: User
): Promise<UserRecord | null> {
  const byId = await findUserRecord(supabase, 'auth_user_id', authUser.id);
  if (byId) {
    return byId;
  }

  const email = authUser.email?.trim().toLowerCase();
  if (email) {
    const byEmail = await findUserRecord(supabase, 'email', email);
    if (byEmail) {
      console.log('🔐 parseUser: Resolved user via email fallback');
      return byEmail;
    }
  }

  return null;
}

async function findUserRecord(
  supabase: TypedSupabaseClient,
  column: 'auth_user_id' | 'email',
  value: string
): Promise<UserRecord | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, active_role, school_id, full_name_ar, full_name_en, profile_roles(role)')
    .eq(column, value)
    .eq('is_active', true)
    .limit(2);

  if (error) {
    console.warn(`⚠️ parseUser: Failed to query users by ${column}:`, error.message);
    return null;
  }

  if (!data || data.length === 0) {
    return null;
  }

  if (data.length > 1) {
    console.warn(`⚠️ parseUser: Multiple user records found for ${column}=${value}, using the first match`);
  }

  const profile = data[0] as any;
  const roles = (profile.profile_roles ?? []).map((entry: { role: string }) => entry.role);
  const activeRole = profile.active_role || roles[0] || 'staff';

  return {
    role: activeRole,
    roles,
    active_role: activeRole,
    school_id: profile.school_id,
    person_id: profile.id,
    full_name_ar: profile.full_name_ar,
    full_name_en: profile.full_name_en,
  };
}

function parseFromMetadata(authUser: User, authSession: Session, logMissingSchoolId = true): AuthUser {
  const claims = authSession.user.user_metadata;
  const appMetadata = authSession.user.app_metadata;
  const role = claims?.role || appMetadata?.role || 'staff';

  // personId is the public.profiles.id (referenced by teacher_schedules.teacher_profile_id,
  // attendance_sessions.started_by, etc.). Fall back to the auth UUID only if metadata is empty.
  const personId =
    claims?.person_id || appMetadata?.person_id || claims?.personId || appMetadata?.personId || authUser.id;
  
  // CRITICAL: Ensure we have a schoolId - try multiple sources
  const schoolId = claims?.school_id || appMetadata?.school_id || claims?.schoolId || appMetadata?.schoolId;

  console.log('👤 Parsed user from metadata:', {
    userId: authUser.id,
    role,
    personId,
    schoolId,
    isTeacher: role === 'teacher',
    hasSchoolId: !!schoolId,
    personIdMatchesUserId: personId === authUser.id,
    claimsKeys: Object.keys(claims || {}),
    appMetadataKeys: Object.keys(appMetadata || {})
  });
  
  // Only log missing schoolId errors on protected routes (not landing page)
  const isPublicRoute = typeof window !== 'undefined' && (
    window.location.pathname === '/' || 
    window.location.pathname.startsWith('/login')
  );
  
  if (!schoolId && logMissingSchoolId && !isPublicRoute) {
    console.error('❌ parseUser: No schoolId found in metadata! This will cause data loading issues.');
    console.error('❌ User metadata:', JSON.stringify({ claims, appMetadata }, null, 2));
    console.error('❌ This user needs their metadata updated. Run:');
    console.error(`   UPDATE auth.users SET raw_user_meta_data = raw_user_meta_data || '{"school_id": "YOUR_SCHOOL_UUID"}' WHERE id = '${authUser.id}';`);
  }

  return {
    id: authUser.id,
    email: authUser.email,
    phone: authUser.phone,
    role,
    personId,
    fullNameAr: claims?.full_name_ar || claims?.fullNameAr || 'مستخدم',
    schoolId: schoolId ? String(schoolId) : '',
    fullNameEn: claims?.full_name_en || claims?.fullNameEn,
    schoolNameAr: claims?.school_name_ar || claims?.schoolNameAr,
    schoolNameEn: claims?.school_name_en || claims?.schoolNameEn,
    avatarUrl: authUser.user_metadata?.avatar_url,
  };
}

function parseFromDatabase(
  authUser: User,
  authSession: Session,
  userData: UserRecord
): AuthUser {
  // personId is the public.profiles.id (referenced by teacher_schedules.teacher_profile_id,
  // attendance_sessions.started_by, etc.).
  const personId = userData.person_id || authUser.id;

  // Use active_role if available, fallback to role
  const activeRole = userData.active_role || userData.role;
  const roles = userData.roles || [userData.role];

  console.log('👤 Parsed user from DB:', {
    userId: authUser.id,
    role: activeRole,
    roles,
    personId,
    isTeacher: activeRole === 'teacher'
  });

  return {
    id: authUser.id,
    email: authUser.email,
    phone: authUser.phone,
    role: activeRole,
    roles,
    activeRole,
    schoolId: String(userData.school_id),
    personId,
    fullNameAr: userData?.full_name_ar || 'مستخدم',
    fullNameEn: userData.full_name_en || undefined,
    schoolNameAr: authSession.user.user_metadata?.school_name_ar,
    schoolNameEn: authSession.user.user_metadata?.school_name_en,
    avatarUrl: authUser.user_metadata?.avatar_url,
  };
}
