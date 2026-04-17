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
  createAttendanceKey,
} from '../data/repository';
import { scheduleCache, attendanceCache } from '../data/cache';
import { perfMonitor } from '../monitoring/performance';

/**
 * Get teacher's daily schedule with real-time status
 * Cached with 5-minute TTL
 */
export async function getDailySchedule(
  teacherId: string,
  date: Date = new Date()
): Promise<DailySchedule> {
  return perfMonitor.track('getDailySchedule', async () => {
    const cacheKey = `schedule:${teacherId}:${date.toDateString()}`;
    
    // Check cache
    const cached = scheduleCache.get(cacheKey);
    if (cached) {
      return enrichScheduleWithRealtime(cached as DailySchedule, date);
    }
    
    // Fetch data
    const dayOfWeek = date.getDay() as any;
    const [sessions, attendanceMap] = await Promise.all([
      fetchClassSessions(teacherId, dayOfWeek),
      fetchAttendanceSnapshots(teacherId, date),
    ]);
  
  // Build schedule classes
  const currentMinutes = getCurrentMinutes();
  const isToday = date.toDateString() === new Date().toDateString();
  
  const classes: ScheduleClass[] = sessions.map(session => {
    const attendanceKey = createAttendanceKey(
      session.grade,
      session.section,
      session.subject,
      session.period.number
    );
    
    const attendance = attendanceMap.get(attendanceKey) || null;
    
    const cls: ScheduleClass = {
      session,
      status: 'upcoming', // Will be enriched
      attendance,
      progress: 0, // Will be enriched
    };
    
    return enrichClass(cls, currentMinutes, isToday);
  });
  
  // Sort by period number
  classes.sort((a, b) => a.session.period.number - b.session.period.number);
  
  const schedule: DailySchedule = {
    date,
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
