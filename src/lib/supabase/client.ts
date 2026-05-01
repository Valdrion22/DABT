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
import { memoryCache, CACHE_TTL } from '@/lib/cache/memory'

export type TypedSupabaseClient = SupabaseClient<Database>

// Singleton client instance to prevent multiple auth contexts
let clientInstance: TypedSupabaseClient | null = null

/**
 * Creates a Supabase client for client-side use (SINGLETON)
 * 
 * This client:
 * - Uses the public anon key (safe for browser)
 * - Handles auth state automatically
 * - Works with Next.js App Router
 * - Respects Row-Level Security (RLS) policies
 * - Automatically includes user context in queries
 * - **Auto-refreshes sessions to prevent sign-outs**
 * - **Uses singleton pattern to prevent multiple instances**
 * 
 * @returns Supabase client instance (singleton)
 * @throws Error if environment variables are missing
 */
export function createClient(): TypedSupabaseClient {
  // Return existing instance if available
  if (clientInstance) {
    // #region agent log
    fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H10',location:'src/lib/supabase/client.ts:createClient:reuse',message:'Browser supabase client reused',data:{reused:true},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return clientInstance
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Please check your .env file.'
    )
  }

  // Create singleton instance
  clientInstance = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
      storageKey: `sb-${String(supabaseUrl).split('//')[1]?.split('.')[0]}-auth-token`,
    },
    global: {
      headers: {
        'x-client-info': 'dabt-web-app',
      },
    },
  })
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H10',location:'src/lib/supabase/client.ts:createClient:new',message:'Browser supabase client created',data:{reused:false},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  
  return clientInstance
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
  const cacheKey = `client:students:${schoolId}:${filters?.grade ?? 'all'}:${filters?.section ?? 'all'}:${filters?.active ?? 'active'}`
  const cached = memoryCache.get<any[]>(cacheKey)
  if (cached) {
    return { data: cached, error: null }
  }

  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H11',location:'src/lib/supabase/client.ts:getStudents',message:'Browser-side getStudents helper called',data:{hasGrade:Boolean(filters?.grade),hasSection:Boolean(filters?.section)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  let query = client
    .from('students')
    .select('*')
    .eq('school_id', String(schoolId))

  if (filters?.grade !== undefined) {
    query = query.eq('grade', String(filters.grade))
  }
  if (filters?.section) {
    query = query.eq('section', filters.section)
  }
  if (filters?.active !== undefined) {
    query = query.eq('is_active', filters.active)
  } else {
    query = query.eq('is_active', true) // Default to active students
  }

  const result = await query.order('full_name_ar')
  if (!result.error && result.data) {
    memoryCache.set(cacheKey, result.data, CACHE_TTL.SEMI_STATIC)
  }

  return result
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
  const cacheKey = `client:student:person_id:${personId}`
  const cached = memoryCache.get<any>(cacheKey)
  if (cached) {
    return { data: cached, error: null }
  }

  const result = await client
    .from('students')
    .select('*')
    .eq('person_id', personId)
    .single()

  if (!result.error && result.data) {
    memoryCache.set(cacheKey, result.data, CACHE_TTL.SEMI_STATIC)
  }

  return result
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
  const cacheKey = `client:exits:${schoolId}:${status ?? 'all'}`
  const cached = memoryCache.get<any[]>(cacheKey)
  if (cached) {
    return { data: cached, error: null }
  }

  let query = client
    .from('exit_requests')
    .select('*, students(*), teachers(*)')
    .eq('school_id', String(schoolId))
    .order('requested_at', { ascending: false })

  if (status) {
    query = query.eq('status', status as any)
  }

  const result = await query
  if (!result.error && result.data) {
    memoryCache.set(cacheKey, result.data, CACHE_TTL.DYNAMIC)
  }

  return result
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
  const cacheKey = `client:behavior:${studentId}`
  const cached = memoryCache.get<any[]>(cacheKey)
  if (cached) {
    return { data: cached, error: null }
  }

  const result = await client
    .from('behavior_incidents')
    .select('*')
    .eq('student_id', studentId)
    .order('incident_time', { ascending: false }) // Fixed: use incident_time not timestamp

  if (!result.error && result.data) {
    memoryCache.set(cacheKey, result.data, CACHE_TTL.DYNAMIC)
  }

  return result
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
  const cacheKey = `client:scan_events:${studentId}:${startDate?.toISOString() ?? 'none'}:${endDate?.toISOString() ?? 'none'}`
  const cached = memoryCache.get<any[]>(cacheKey)
  if (cached) {
    return { data: cached, error: null }
  }

  let query = client
    .from('scan_events')
    .select('*')
    .eq('person_id', studentId)
    .order('timestamp', { ascending: false })

  if (startDate) {
    query = query.gte('timestamp', startDate.toISOString())
  }
  if (endDate) {
    query = query.lte('timestamp', endDate.toISOString())
  }

  const result = await query
  if (!result.error && result.data) {
    memoryCache.set(cacheKey, result.data, CACHE_TTL.DYNAMIC)
  }

  return result
}
