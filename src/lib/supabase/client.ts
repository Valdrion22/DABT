/**
 * Client-side Supabase Client
 * 
 * STANDARD BROWSER CLIENT - Use this for all client-side operations
 * 
 * This creates a Supabase client for use in client components and hooks.
 * Uses the public anon key which is safe to expose in the browser.
 * All queries are subject to Row-Level Security (RLS) policies.
 * 
 * For server-side operations, use @/lib/supabase/server instead.
 * 
 * @example
 * ```typescript
 * import { createClient } from '@/lib/supabase/client'
 * 
 * const supabase = createClient()
 * const { data: students } = await supabase
 *   .from('students')
 *   .select('*')
 *   .eq('school_id', schoolId)
 * ```
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './types'
import type { SupabaseClient } from '@supabase/supabase-js'

export type TypedSupabaseClient = SupabaseClient<Database>

// Singleton client instance
let supabaseClient: TypedSupabaseClient | null = null

/**
 * Creates a Supabase client for client-side use (SINGLETON)
 * 
 * This client:
 * - Uses the public anon key (safe for browser)
 * - Handles auth state automatically
 * - Works with Next.js App Router
 * - Respects Row-Level Security (RLS) policies
 * - Automatically includes user context in queries
 * - **Created once per browser session (singleton pattern)**
 * - **Auto-refreshes sessions to prevent sign-outs**
 * 
 * @returns Supabase client instance
 * @throws Error if environment variables are missing
 */
export function createClient(): TypedSupabaseClient {
  // Return existing client if already created
  if (supabaseClient) {
    return supabaseClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Please check your .env file.'
    )
  }

  // Create and cache the client with persistent session
  supabaseClient = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  })
  
  return supabaseClient
}

/**
 * Typed query helpers for common operations
 */

/**
 * Get students for a school with optional filters
 * 
 * @example
 * ```typescript
 * const students = await getStudents(supabase, schoolId, { grade: 10, section: 'A' })
 * ```
 */
export async function getStudents(
  client: TypedSupabaseClient,
  schoolId: number,
  filters?: { grade?: number; section?: string; active?: boolean }
) {
  let query = client
    .from('students')
    .select('*')
    .eq('school_id', schoolId)

  if (filters?.grade !== undefined) {
    query = query.eq('grade', filters.grade)
  }
  if (filters?.section) {
    query = query.eq('section', filters.section)
  }
  if (filters?.active !== undefined) {
    query = query.eq('is_active', filters.active)
  } else {
    query = query.eq('is_active', true) // Default to active students
  }

  return query.order('full_name_ar')
}

/**
 * Get student by person_id
 * 
 * @example
 * ```typescript
 * const student = await getStudentByPersonId(supabase, personId)
 * ```
 */
export async function getStudentByPersonId(
  client: TypedSupabaseClient,
  personId: number
) {
  return client
    .from('students')
    .select('*')
    .eq('person_id', personId)
    .single()
}

/**
 * Get exit requests for a school with optional status filter
 * 
 * @example
 * ```typescript
 * const exits = await getExitRequests(supabase, schoolId, 'pending')
 * ```
 */
export async function getExitRequests(
  client: TypedSupabaseClient,
  schoolId: number,
  status?: string
) {
  let query = client
    .from('exit_requests')
    .select('*, students(*), teachers(*)')
    .eq('school_id', schoolId)
    .order('requested_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  return query
}

/**
 * Get behavior incidents for a student
 * 
 * @example
 * ```typescript
 * const incidents = await getBehaviorIncidents(supabase, studentId)
 * ```
 */
export async function getBehaviorIncidents(
  client: TypedSupabaseClient,
  studentId: number
) {
  return client
    .from('behavior_incidents')
    .select('*')
    .eq('student_id', studentId)
    .order('timestamp', { ascending: false })
}

/**
 * Get scan events for a student with date range
 * 
 * @example
 * ```typescript
 * const events = await getScanEvents(supabase, studentId, startDate, endDate)
 * ```
 */
export async function getScanEvents(
  client: TypedSupabaseClient,
  studentId: number,
  startDate?: Date,
  endDate?: Date
) {
  let query = client
    .from('scan_events')
    .select('*')
    .eq('student_id', studentId)
    .order('timestamp', { ascending: false })

  if (startDate) {
    query = query.gte('timestamp', startDate.toISOString())
  }
  if (endDate) {
    query = query.lte('timestamp', endDate.toISOString())
  }

  return query
}
