/**
 * Data Prefetching System
 * Loads ALL data immediately on dashboard load for <1ms page access
 */

import { QueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { CACHE_CONFIG } from './config';
import { setCachedMany } from './manager';
import { memoryCache, CACHE_KEYS, CACHE_TTL } from './memory';

interface PrefetchOptions {
  schoolId: string;
  personId?: number;
  role?: string;
}

// Track last prefetch to avoid re-running on every mount
let lastPrefetchKey: string | null = null;
let lastPrefetchTime = 0;
const PREFETCH_COOLDOWN = 300000; // 5 minutes

/**
 * Prefetch ALL data immediately for <1ms access
 * Skips if already prefetched recently for same school/user
 */
export async function prefetchAll(options: PrefetchOptions) {
  const { schoolId, personId, role } = options;

  // Skip if prefetched recently for same user/school
  const prefetchKey = `${schoolId}-${personId}-${role}`;
  const now = Date.now();
  if (prefetchKey === lastPrefetchKey && (now - lastPrefetchTime) < PREFETCH_COOLDOWN) {
    return;
  }
  lastPrefetchKey = prefetchKey;
  lastPrefetchTime = now;

  const startTime = performance.now();

  const supabase = createClient();
  
  // Fetch EVERYTHING in parallel
  const [
    studentsResult,
    teachersResult,
    schedulesResult,
    behaviorCategoriesResult,
    exitDestinationsResult,
    recentIncidentsResult,
    recentExitsResult,
    statsResult,
  ] = await Promise.all([
    supabase.from('students').select('*').eq('school_id', schoolId).eq('is_active', true).order('full_name_ar'),
    supabase.from('teachers').select('*').eq('school_id', schoolId).eq('is_active', true),
    personId ? supabase.from('schedules').select('*').eq('teacher_id', personId).order('day_of_week', { ascending: true }) : Promise.resolve({ data: null, error: null }),
    supabase.from('behavior_categories').select('*').eq('school_id', schoolId).order('name'),
    supabase.from('exit_destinations').select('*').eq('school_id', schoolId).eq('is_active', true).order('name'),
    supabase.from('behavior_incidents').select('*').eq('school_id', schoolId).gte('incident_time', new Date().toISOString().split('T')[0]).order('incident_time', { ascending: false }).limit(100),
    supabase.from('exit_requests').select('*').eq('school_id', schoolId).gte('created_at', new Date().toISOString().split('T')[0]).order('created_at', { ascending: false }).limit(100),
    Promise.all([
      supabase.from('behavior_incidents').select('*', { count: 'exact', head: true }).eq('school_id', schoolId).gte('incident_time', new Date().toISOString().split('T')[0]),
      supabase.from('exit_requests').select('*', { count: 'exact', head: true }).eq('school_id', schoolId).gte('created_at', new Date().toISOString().split('T')[0]),
      supabase.from('exit_requests').select('*', { count: 'exact', head: true }).eq('school_id', schoolId).eq('status', 'pending'),
    ]),
  ]);

  // Store in synchronous memory cache
  if (studentsResult.data) {
    memoryCache.set(CACHE_KEYS.STUDENTS(schoolId), studentsResult.data, CACHE_TTL.SEMI_STATIC);
    studentsResult.data.forEach((student: any) => {
      memoryCache.set(CACHE_KEYS.STUDENT(student.id), student, CACHE_TTL.SEMI_STATIC);
    });
  }

  if (teachersResult.data) {
    memoryCache.set(CACHE_KEYS.TEACHERS(schoolId), teachersResult.data, CACHE_TTL.SEMI_STATIC);
  }

  if (schedulesResult.data && personId) {
    memoryCache.set(CACHE_KEYS.SCHEDULES(personId), schedulesResult.data, CACHE_TTL.SEMI_STATIC);
  }

  if (behaviorCategoriesResult.data) {
    memoryCache.set(CACHE_KEYS.BEHAVIOR_CATEGORIES(schoolId), behaviorCategoriesResult.data, CACHE_TTL.STATIC);
  }

  if (exitDestinationsResult.data) {
    memoryCache.set(CACHE_KEYS.EXIT_DESTINATIONS(schoolId), exitDestinationsResult.data, CACHE_TTL.STATIC);
  }

  if (recentIncidentsResult.data) {
    memoryCache.set(`recent-incidents:${schoolId}`, recentIncidentsResult.data, CACHE_TTL.DYNAMIC);
  }

  if (recentExitsResult.data) {
    memoryCache.set(`recent-exits:${schoolId}`, recentExitsResult.data, CACHE_TTL.DYNAMIC);
  }

  if (statsResult) {
    const [behaviorCount, exitsCount, pendingCount] = statsResult;
    const stats = {
      todayBehavior: behaviorCount.count || 0,
      todayExits: exitsCount.count || 0,
      pendingExits: pendingCount.count || 0,
      timestamp: Date.now(),
    };
    memoryCache.set(CACHE_KEYS.DASHBOARD_STATS(schoolId), stats, CACHE_TTL.REALTIME);
  }

  const endTime = performance.now();
  
  return true;
}

/**
 * Clear all caches
 */
export function clearAllCaches() {
  memoryCache.clear();
}

// ============================================================================
// Legacy functions (backward compatibility)
// ============================================================================

/**
 * Prefetch all essential data on login
 */
export async function prefetchOnLogin(queryClient: QueryClient, schoolId: string) {
  if (!CACHE_CONFIG.PREFETCH.ENABLED) return;

  const supabase = createClient();
  const prefetchPromises: Promise<any>[] = [];

  // Prefetch students
  if (CACHE_CONFIG.PREFETCH.ON_LOGIN.includes('students')) {
    prefetchPromises.push(
      Promise.resolve(
        supabase
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .order('full_name_ar')
          .then(({ data }) => {
            if (data) {
              setCachedMany('students', data, 'by-school', schoolId, {
                ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
              });
            }
          })
      )
    );
  }

  // Prefetch teachers
  if (CACHE_CONFIG.PREFETCH.ON_LOGIN.includes('teachers')) {
    prefetchPromises.push(
      Promise.resolve(
        supabase
          .from('users')
          .select('*')
          .eq('school_id', schoolId)
          .eq('role', 'teacher')
          .eq('is_active', true)
          .then(({ data }) => {
            if (data) {
              setCachedMany('teachers', data, 'by-school', schoolId, {
                ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
              });
            }
          })
      )
    );
  }

  // Prefetch classes
  if (CACHE_CONFIG.PREFETCH.ON_LOGIN.includes('classes')) {
    prefetchPromises.push(
      Promise.resolve(
        supabase
          .from('classes')
          .select('*')
          .eq('school_id', schoolId)
          .order('grade')
          .then(({ data }) => {
            if (data) {
              setCachedMany('classes', data, 'by-school', schoolId, {
                ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
              });
            }
          })
      )
    );
  }

  // Prefetch subjects (static data)
  if (CACHE_CONFIG.PREFETCH.ON_LOGIN.includes('subjects')) {
    prefetchPromises.push(
      Promise.resolve(
        supabase
          .from('subjects')
          .select('*')
          .order('name_ar')
          .then(({ data }) => {
            if (data) {
              setCachedMany('static', data, 'type', 'subjects', {
                ttl: CACHE_CONFIG.TTL.STATIC,
              });
            }
          })
      )
    );
  }

  // Prefetch destinations (static data)
  if (CACHE_CONFIG.PREFETCH.ON_LOGIN.includes('destinations')) {
    prefetchPromises.push(
      Promise.resolve(
        supabase
          .from('exit_destinations')
          .select('*')
          .order('name_ar')
          .then(({ data }) => {
            if (data) {
              setCachedMany('static', data, 'type', 'destinations', {
                ttl: CACHE_CONFIG.TTL.STATIC,
              });
            }
          })
      )
    );
  }

  // Wait for all prefetches (don't block login)
  await Promise.allSettled(prefetchPromises);
}

/**
 * Prefetch dashboard data
 */
export async function prefetchDashboard(queryClient: QueryClient, schoolId: string, role: string) {
  if (!CACHE_CONFIG.PREFETCH.ENABLED) return;

  const supabase = createClient();
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
  const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();

  const prefetchPromises: Promise<any>[] = [];

  // Prefetch today's attendance
  prefetchPromises.push(
    Promise.resolve(
      supabase
        .from('attendance_logs')
        .select('*')
        .eq('school_id', schoolId)
        .gte('scanned_at', startOfDay)
        .lte('scanned_at', endOfDay)
        .then(({ data }) => {
          if (data) {
            setCachedMany('attendance', data, 'by-date', startOfDay, {
              ttl: CACHE_CONFIG.TTL.DYNAMIC,
            });
          }
        })
    )
  );

  // Prefetch pending incidents
  prefetchPromises.push(
    Promise.resolve(
      supabase
        .from('behavior_incidents')
        .select('*')
        .eq('school_id', schoolId)
        .eq('resolution_status', 'pending')
        .order('incident_time', { ascending: false })
        .limit(50)
        .then(({ data }) => {
          if (data) {
            setCachedMany('incidents', data, 'by-status', 'pending', {
              ttl: CACHE_CONFIG.TTL.DYNAMIC,
            });
          }
        })
    )
  );

  // Prefetch pending exits
  prefetchPromises.push(
    Promise.resolve(
      supabase
        .from('exit_requests')
        .select('*')
        .eq('school_id', schoolId)
        .eq('status', 'pending')
        .order('requested_at', { ascending: false })
        .limit(50)
        .then(({ data }) => {
          if (data) {
            setCachedMany('exits', data, 'by-status', 'pending', {
              ttl: CACHE_CONFIG.TTL.DYNAMIC,
            });
          }
        })
    )
  );

  await Promise.allSettled(prefetchPromises);
}

/**
 * Background sync - refresh stale data
 */
export async function backgroundSync(queryClient: QueryClient, schoolId: string) {
  if (!CACHE_CONFIG.SYNC.ENABLED) return;

  const supabase = createClient();

  try {
    // Sync students (if stale)
    const { data: students } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('full_name_ar');

    if (students) {
      await setCachedMany('students', students, 'by-school', schoolId, {
        ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
      });
    }

    // Sync pending incidents
    const { data: incidents } = await supabase
      .from('behavior_incidents')
      .select('*')
      .eq('school_id', schoolId)
      .eq('resolution_status', 'pending')
      .order('incident_time', { ascending: false })
      .limit(50);

    if (incidents) {
      await setCachedMany('incidents', incidents, 'by-status', 'pending', {
        ttl: CACHE_CONFIG.TTL.DYNAMIC,
      });
    }

    // Sync pending exits
    const { data: exits } = await supabase
      .from('exit_requests')
      .select('*')
      .eq('school_id', schoolId)
      .eq('status', 'pending')
      .order('requested_at', { ascending: false })
      .limit(50);

    if (exits) {
      await setCachedMany('exits', exits, 'by-status', 'pending', {
        ttl: CACHE_CONFIG.TTL.DYNAMIC,
      });
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

/**
 * Start background sync interval
 */
export function startBackgroundSync(queryClient: QueryClient, schoolId: string) {
  if (!CACHE_CONFIG.SYNC.ENABLED) return null;

  const interval = setInterval(() => {
    backgroundSync(queryClient, schoolId);
  }, CACHE_CONFIG.SYNC.INTERVAL);

  return () => clearInterval(interval);
}
