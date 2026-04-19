/**
 * Data Prefetching System
 * Preload data on login and navigation to minimize wait times
 */

import { QueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { CACHE_CONFIG } from './config';
import { setCachedMany } from './manager';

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
