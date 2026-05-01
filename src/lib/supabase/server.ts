/**
 * Supabase Server Client
 * 
 * STANDARD SERVER CLIENT - Use this for all server-side operations
 * 
 * Server-side Supabase connection for Next.js Server Components, API Routes, and Server Actions.
 * Uses cookie-based authentication and respects Row-Level Security (RLS) policies.
 * 
 * For client-side operations, use @/lib/supabase/client instead.
 * 
 * @example
 * ```typescript
 * import { createClient } from '@/lib/supabase/server'
 * 
 * export async function GET() {
 *   const supabase = await createClient()
 *   const { data } = await supabase.from('students').select('*')
 *   return Response.json(data)
 * }
 * ```
 */

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cache } from 'react';
import type { Database } from './types';
import type { SupabaseClient } from '@supabase/supabase-js';

export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Creates a Supabase client for server-side use
 * CACHED - Only creates one client per request
 * 
 * This client:
 * - Uses cookie-based authentication
 * - Respects Row-Level Security (RLS) policies
 * - Works with Next.js Server Components and API Routes
 * - Automatically includes user context from cookies
 * 
 * @returns Promise<Supabase client instance>
 * @throws Error if environment variables are missing
 */
export const createClient = cache(async (): Promise<TypedSupabaseClient> => {
  const cookieStore = await cookies();
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H5',location:'src/lib/supabase/server.ts:createClient',message:'createClient invoked',data:{hasCookies:true},timestamp:Date.now()})}).catch(()=>{});
  // #endregion

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Please check your .env file.'
    );
  }

  return createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch (error) {
            // The `delete` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );
});

/**
 * Get the current authenticated user from server context
 * CACHED - Only fetches once per request
 * 
 * @example
 * ```typescript
 * const user = await getCurrentUser()
 * if (!user) {
 *   return Response.json({ error: 'Unauthorized' }, { status: 401 })
 * }
 * ```
 */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  
  // SECURITY FIX: Use getUser() directly - it validates the session internally
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    return null;
  }
  
  if (error || !user) {
    return null;
  }
  
  return user;
});

/**
 * Get the current user's school_id from their user record
 * CACHED - Only fetches once per request
 * 
 * @example
 * ```typescript
 * const schoolId = await getUserSchoolId()
 * if (!schoolId) {
 *   return Response.json({ error: 'School not found' }, { status: 404 })
 * }
 * ```
 */
export const getUserSchoolId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return null;
  }
  
  const { data: userData, error } = await (supabase
    .from('users') as any)
    .select('school_id')
    .eq('id', user.id)
    .single();
  
  if (error || !userData) {
    return null;
  }
  
  return userData?.school_id || null;
});

/**
 * Require authenticated user (throws if not authenticated)
 * Use this in server actions and API routes that require authentication
 * 
 * @throws Error if user is not authenticated
 * @returns Authenticated user object
 * 
 * @example
 * ```typescript
 * export async function myServerAction() {
 *   const user = await requireAuth();
 *   // user is guaranteed to be authenticated here
 * }
 * ```
 */
export const requireAuth = cache(async () => {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('Unauthorized: Authentication required');
  }

  return user;
});

/**
 * Require user to have specific role
 * Use this in server actions that require specific permissions
 * 
 * @param allowedRoles Array of roles that are allowed to access this resource
 * @throws Error if user is not authenticated or doesn't have required role
 * @returns Object with user and role
 * 
 * @example
 * ```typescript
 * export async function deleteStudent(studentId: number) {
 *   const { user, role } = await requireRole(['principal', 'admin']);
 *   // Only principals and admins can reach here
 * }
 * ```
 */
export async function requireRole(allowedRoles: string[]) {
  const user = await requireAuth();
  const supabase = await createClient();
  
  const { data: userRecord } = await (supabase
    .from('users') as any)
    .select('role, school_id, is_active')
    .eq('id', user.id)
    .single();
  
  if (!userRecord) {
    throw new Error('Unauthorized: User profile not found');
  }
  
  if (!userRecord.is_active) {
    throw new Error('Unauthorized: Account is inactive');
  }
  
  if (!allowedRoles.includes(userRecord.role)) {
    throw new Error(`Unauthorized: Requires one of: ${allowedRoles.join(', ')}`);
  }
  
  return { user, role: userRecord.role, schoolId: userRecord.school_id };
}

/**
 * Require user to belong to specific school
 * Use this to verify user has access to school-specific resources
 * 
 * @param schoolId School ID to verify access to
 * @throws Error if user doesn't belong to the specified school
 * @returns User object
 * 
 * @example
 * ```typescript
 * export async function getStudents(schoolId: string) {
 *   await requireSchoolAccess(schoolId);
 *   // User is guaranteed to belong to this school
 * }
 * ```
 */
export async function requireSchoolAccess(schoolId: string) {
  const user = await requireAuth();
  const userSchoolId = await getUserSchoolId();
  
  if (!userSchoolId) {
    throw new Error('Unauthorized: School not found');
  }
  
  if (userSchoolId !== schoolId) {
    throw new Error('Unauthorized: Cannot access data from other schools');
  }
  
  return user;
}

/**
 * Get the current user's teacher record
 * 
 * @example
 * ```typescript
 * const teacher = await getCurrentTeacher()
 * if (!teacher) {
 *   return Response.json({ error: 'Teacher not found' }, { status: 404 })
 * }
 * ```
 */
export const getCurrentTeacher = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  
  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();
  
  return userData;
});

/**
 * Typed query helpers for common server-side operations
 */

/**
 * Get students for the current user's school
 * 
 * @example
 * ```typescript
 * const students = await getStudentsForCurrentSchool({ grade: 10 })
 * ```
 */
export async function getStudentsForCurrentSchool(
  filters?: { grade?: number; section?: string; active?: boolean }
) {
  const supabase = await createClient();
  const schoolId = await getUserSchoolId();
  
  if (!schoolId) {
    throw new Error('School ID not found for current user');
  }
  
  let query = supabase
    .from('students')
    .select('*')
    .eq('school_id', schoolId);

  if (filters?.grade !== undefined) {
    query = query.eq('grade', String(filters.grade));
  }
  if (filters?.section) {
    query = query.eq('section', filters.section);
  }
  if (filters?.active !== undefined) {
    query = query.eq('is_active', filters.active);
  } else {
    query = query.eq('is_active', true);
  }

  return query.order('full_name_ar');
}

/**
 * Get exit requests for the current user's school
 * 
 * @example
 * ```typescript
 * const exits = await getExitRequestsForCurrentSchool('pending')
 * ```
 */
export async function getExitRequestsForCurrentSchool(status?: string) {
  const supabase = await createClient();
  const schoolId = await getUserSchoolId();
  
  if (!schoolId) {
    throw new Error('School ID not found for current user');
  }
  
  let query = supabase
    .from('exit_requests')
    .select('*, students(*), teachers(*)')
    .eq('school_id', schoolId)
    .order('requested_at', { ascending: false });

  if (status) {
    query = query.eq('status', status as any);
  }

  return query;
}
