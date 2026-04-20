/**
 * Schedule System - Schedule Service
 * Business logic layer - orchestrates data fetching and computation
 */

import type { DailySchedule, ScheduleClass } from '../core/types';
import { getCurrentMinutes } from '../core/time';
import { enrichClass, calculateStats } from '../core/calculator';
import {
  fetchClassSessions,
  fetchAttendanceSnapshots,
} from '../data/repository';
import { createAttendanceKey } from '../utils/keys';
import { scheduleCache, attendanceCache } from '../data/cache';
import { perfMonitor } from '../monitoring/performance';

/**
 * Get teacher's daily schedule with real-time status
 * Cached with 5-minute TTL
 * OPTIMIZED: Better cache key, reduced redundant operations, parallel queries
 */
export async function getDailySchedule(
  teacherId: string,
  date: Date = new Date()
): Promise<DailySchedule> {
  return perfMonitor.track('getDailySchedule', async () => {
    const startTime = performance.now();
    
    // Normalize date to avoid cache misses from time differences
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    const cacheKey = `schedule:${teacherId}:${normalizedDate.getTime()}`;
    
    // Check cache
    const cacheCheckTime = performance.now();
    const cached = scheduleCache.get(cacheKey);
    if (cached) {
      const cacheHitTime = performance.now() - startTime;
      if (cacheHitTime > 5) {
        console.log(`[PERF] Cache hit took ${cacheHitTime.toFixed(2)}ms`);
      }
      return enrichScheduleWithRealtime(cached as DailySchedule, normalizedDate);
    }
    
    const cacheMissTime = performance.now() - cacheCheckTime;
    console.log(`[PERF] Cache miss, fetching data (cache check: ${cacheMissTime.toFixed(2)}ms)`);
    
    // Fetch data in parallel
    const dayOfWeek = normalizedDate.getDay() as any;
    const fetchStart = performance.now();
    const [sessions, attendanceMap] = await Promise.all([
      fetchClassSessions(teacherId, dayOfWeek),
      fetchAttendanceSnapshots(teacherId, normalizedDate),
    ]);
    const fetchTime = performance.now() - fetchStart;
    console.log(`[PERF] Parallel fetch took ${fetchTime.toFixed(2)}ms (sessions: ${sessions.length}, attendance: ${attendanceMap.size})`);
  
  // Build schedule classes
  const buildStart = performance.now();
  const currentMinutes = getCurrentMinutes();
  const isToday = normalizedDate.toDateString() === new Date().toDateString();
  
  // Pre-allocate array for better performance
  const classes: ScheduleClass[] = new Array(sessions.length);
  
  for (let i = 0; i < sessions.length; i++) {
    const session = sessions[i];
    const attendanceKey = createAttendanceKey(
      session.grade,
      session.section,
      session.subject,
      session.period.number
    );
    
    const attendance = attendanceMap.get(attendanceKey) || null;
    
    classes[i] = enrichClass({
      session,
      status: 'upcoming',
      attendance,
      progress: 0,
    }, currentMinutes, isToday);
  }
  const buildTime = performance.now() - buildStart;
  console.log(`[PERF] Build schedule took ${buildTime.toFixed(2)}ms`);
  
  // Sessions are already sorted by period_id from query
  
  const schedule: DailySchedule = {
    date: normalizedDate,
    dayOfWeek,
    classes,
    stats: calculateStats(classes),
  };
  
    // Cache it
    scheduleCache.set(cacheKey, schedule);
    
    const totalTime = performance.now() - startTime;
    console.log(`[PERF] Total getDailySchedule: ${totalTime.toFixed(2)}ms`);
    
    return schedule;
  }, { teacherId, date: date.toISOString() });
}

/**
 * Enrich cached schedule with real-time status
 * Avoids re-fetching data for status updates
 */
function enrichScheduleWithRealtime(
  schedule: DailySchedule,
  date: Date
): DailySchedule {
  const currentMinutes = getCurrentMinutes();
  const isToday = date.toDateString() === new Date().toDateString();
  
  const classes = schedule.classes.map(cls =>
    enrichClass(cls, currentMinutes, isToday)
  );
  
  return {
    ...schedule,
    classes,
    stats: calculateStats(classes),
  };
}

/**
 * Invalidate schedule cache for a teacher
 * Call this when schedule data changes
 */
export function invalidateScheduleCache(teacherId: string, date?: Date): void {
  if (date) {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    const cacheKey = `schedule:${teacherId}:${normalizedDate.getTime()}`;
    scheduleCache.invalidate(cacheKey);
  } else {
    // Invalidate all for this teacher (brute force)
    scheduleCache.clear();
  }
}

/**
 * Invalidate attendance cache
 * Call this when attendance is taken
 */
export function invalidateAttendanceCache(): void {
  attendanceCache.clear();
}
