/**
 * Intelligent Schedule Caching System
 * Caches schedules with smart invalidation
 * Updates only when principal makes changes
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { cache } from 'react';
import { getCached, setCached, invalidateCache } from '@/lib/cache/manager';
import { CACHE_CONFIG } from '@/lib/cache/config';

export interface CachedSchedule {
  teacherId: string;
  schedule: any[];
  cachedAt: number;
  expiresAt: number;
  version: number;  // Increments when schedule changes
}

/**
 * Get schedule version (increments when principal makes changes)
 * This is how we know when to invalidate cache
 */
export const getScheduleVersion = cache(async (schoolId: string): Promise<number> => {
  const supabase = await createClient();
  
  // Check for recent schedule modifications
  const { data } = await supabase
    .from('schedule_modifications')
    .select('id, modified_at')
    .eq('school_id', schoolId)
    .order('modified_at', { ascending: false })
    .limit(1)
    .single() as { data: { modified_at: string } | null; error: any };
  
  // If no modifications, use default version
  if (!data) return 1;
  
  // Use timestamp as version number
  return new Date(data.modified_at).getTime();
});

/**
 * Get teacher schedule with intelligent caching
 * Cache for 1 hour unless principal makes changes
 */
export async function getScheduleWithSmartCache(
  teacherId: string,
  schoolId: string,
  date: Date = new Date()
) {
  const cacheKey = `schedule-${teacherId}-${date.toISOString().split('T')[0]}`;
  
  // Get current schedule version
  const currentVersion = await getScheduleVersion(schoolId);
  
  // Try to get from cache
  const cached = await getCached<CachedSchedule>('static', cacheKey, {
    ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
  });
  
  // If cached and version matches, return cached data
  if (cached && cached.version === currentVersion && cached.expiresAt > Date.now()) {
    return {
      schedule: cached.schedule,
      fromCache: true,
      version: cached.version,
      age: Date.now() - cached.cachedAt,
    };
  }
  
  // Fetch fresh schedule
  const { getTeacherScheduleForDay } = await import('@/lib/api/server/queries/teacher-schedule');
  const schedule = await getTeacherScheduleForDay(teacherId, date);
  
  // Cache it
  const cachedSchedule: CachedSchedule = {
    teacherId,
    schedule,
    cachedAt: Date.now(),
    expiresAt: Date.now() + CACHE_CONFIG.TTL.SEMI_STATIC,
    version: currentVersion,
  };
  
  await setCached('static', cacheKey, cachedSchedule, {
    ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
  });
  
  return {
    schedule,
    fromCache: false,
    version: currentVersion,
    age: 0,
  };
}

/**
 * Invalidate schedule cache when principal makes changes
 * Call this when:
 * - Principal swaps lessons
 * - Principal shortens day
 * - Principal changes lesson duration
 */
export async function invalidateScheduleCache(schoolId: string, reason: string) {
  const supabase = await createClient();
  
  // Record the modification
  await supabase
    .from('schedule_modifications')
    .insert({
      school_id: schoolId,
      reason,
      modified_at: new Date().toISOString(),
    } as any);
  
  // Clear schedule cache
  await invalidateCache('static');
  
  console.log(`✅ Schedule cache invalidated: ${reason}`);
}

/**
 * Prefetch schedules for all teachers
 * Run this on login to make everything instant
 */
export async function prefetchAllTeacherSchedules(schoolId: string) {
  const supabase = await createClient();
  
  // Get all teachers
  const { data: teachers } = await supabase
    .from('users')
    .select('id')
    .eq('school_id', schoolId)
    .eq('role', 'teacher')
    .eq('is_active', true) as { data: { id: string }[] | null; error: any };
  
  if (!teachers) return;
  
  const today = new Date();
  
  // Prefetch schedules in parallel
  await Promise.all(
    teachers.map(teacher => 
      getScheduleWithSmartCache(teacher.id, schoolId, today)
    )
  );
  
  console.log(`✅ Prefetched schedules for ${teachers.length} teachers`);
}
