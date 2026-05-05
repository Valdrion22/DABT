/**
 * Supabase Server Client
 *
 * Standard server-side Supabase helpers for App Router code.
 */

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { cache } from 'react';
import type { Database } from './types';

export type TypedSupabaseClient = SupabaseClient<Database>;

export const createClient = cache(async (): Promise<TypedSupabaseClient> => {
  const cookieStore = await cookies();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Please check your .env file.');
  }

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Ignored in Server Components where cookie mutation is not allowed.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: '', ...options, maxAge: 0 });
        } catch {
          // Ignored in Server Components where cookie mutation is not allowed.
        }
      },
    },
  });
});

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
});

export const getUserSchoolId = cache(async (): Promise<string | null> => {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const supabase = await createClient();
  const { data: userData, error } = await (supabase.from('users') as any)
    .select('school_id')
    .eq('id', user.id)
    .single();

  if (error || !userData) {
    return null;
  }

  return userData.school_id ?? null;
});

export const requireAuth = cache(async () => {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized: Authentication required');
  }

  return user;
});

export async function requireRole(allowedRoles: string[]) {
  const user = await requireAuth();
  const supabase = await createClient();

  const { data: userRecord } = await (supabase.from('users') as any)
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

export const getCurrentTeacher = cache(async () => {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.from('users').select('*').eq('id', user.id).single();
  return userData;
});

export async function getStudentsForCurrentSchool(filters?: {
  grade?: number;
  section?: string;
  active?: boolean;
}) {
  const supabase = await createClient();
  const schoolId = await getUserSchoolId();

  if (!schoolId) {
    throw new Error('School ID not found for current user');
  }

  let query = supabase.from('students').select('*').eq('school_id', schoolId);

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
