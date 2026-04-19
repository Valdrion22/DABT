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
 * OPTIMIZED: Better cache key, reduced redundant operations
 */
export async function getDailySchedule(
  teacherId: string,
  date: Date = new Date()
): Promise<DailySchedule> {
  return perfMonitor.track('getDailySchedule', async () => {
    // Normalize date to avoid cache misses from time differences
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    const cacheKey = `schedule:${teacherId}:${normalizedDate.getTime()}`;
    
    // Check cache
    const cached = scheduleCache.get(cacheKey);
    if (cached) {
      return enrichScheduleWithRealtime(cached as DailySchedule, normalizedDate);
    }
    
    // Fetch data in parallel
    const dayOfWeek = normalizedDate.getDay() as any;
    const [sessions, attendanceMap] = await Promise.all([
      fetchClassSessions(teacherId, dayOfWeek),
      fetchAttendanceSnapshots(teacherId, normalizedDate),
    ]);
  
  // Build schedule classes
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
  
  // Sessions are already sorted by period_id from query
  
  const schedule: DailySchedule = {
    date: normalizedDate,
    dayOfWeek,
    classes,
    stats: calculateStats(classes),
  };
  
    // Cache it
    scheduleCache.set(cacheKey, schedule);
    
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
    const cacheKey = `schedule:${teacherId}:${date.toDateString()}`;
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
