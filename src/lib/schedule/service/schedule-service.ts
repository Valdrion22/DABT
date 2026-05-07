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
  fetchStudentCounts,
} from '../data/repository';
import { createAttendanceKey } from '../utils/keys';
import { scheduleCache, attendanceCache } from '../data/cache';
import { perfMonitor } from '../monitoring/performance';
import { createServiceClient } from '@/lib/supabase/service';

// Cache school_id lookups in memory
const schoolIdCache = new Map<string, string>();

/**
 * Get teacher's school_id (cached)
 * This enables better database index usage
 */
async function getTeacherSchoolId(teacherId: string): Promise<string | undefined> {
  // Check memory cache first
  if (schoolIdCache.has(teacherId)) {
    return schoolIdCache.get(teacherId);
  }
  
  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('id', teacherId)
      .single<{ school_id: string }>();
    
    if (data?.school_id) {
      schoolIdCache.set(teacherId, data.school_id);
      return data.school_id;
    }
  } catch (error) {

    console.error('Error fetching school_id:', error);
  }
  
  return undefined;
}

/**
 * Get teacher's daily schedule with real-time status
 * Cached with 5-minute TTL
 * OPTIMIZED: Better cache key, reduced redundant operations, parallel queries
 */
export async function getDailySchedule(
  teacherId: string,
  date: Date = new Date()
): Promise<DailySchedule> {
  // Normalize date BEFORE tracking to avoid corruption
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);
  const dateStr = normalizedDate.toISOString().split('T')[0];
  
  console.log('📅 getDailySchedule called:', { teacherId, dateStr });
  
  return perfMonitor.track('getDailySchedule', async () => {
    const startTime = performance.now();
    const dayOfWeek = normalizedDate.getDay() as any;
    
    console.log('📆 Day of week:', dayOfWeek, '(0=Sunday, 1=Monday, etc.)');
    
    // OPTIMIZED: Use day of week in cache key for better hit rate
    const cacheKey = `schedule:${teacherId}:${dayOfWeek}:${dateStr}`;
    
    // Check cache
    const cacheCheckTime = performance.now();
    const cached = scheduleCache.get(cacheKey);
    if (cached) {
      const cacheHitTime = performance.now() - startTime;
      console.log('✅ Cache hit for schedule:', cacheKey);
      return enrichScheduleWithRealtime(cached as DailySchedule, normalizedDate);
    }
    
    console.log('❌ Cache miss for schedule:', cacheKey);
    
    const cacheMissTime = performance.now() - cacheCheckTime;
    
    // Get school_id from teacher context (if available)
    // This enables better index usage in queries
    const schoolId = await getTeacherSchoolId(teacherId);
    console.log('🏫 Teacher school_id:', schoolId);
    
    // Fetch data in parallel
    const fetchStart = performance.now();
    const [sessions, attendanceMap, studentCountMap] = await Promise.all([
      fetchClassSessions(teacherId, dayOfWeek, schoolId),
      fetchAttendanceSnapshots(teacherId, normalizedDate, schoolId),
      schoolId ? fetchStudentCounts(schoolId) : Promise.resolve(new Map<string, number>()),
    ]);
    const fetchTime = performance.now() - fetchStart;
    
    console.log('📊 Fetched data:', {
      sessionsCount: sessions.length,
      attendanceCount: attendanceMap.size,
      studentCountsCount: studentCountMap.size,
      fetchTimeMs: fetchTime.toFixed(2)
    });
  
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
    
    // Get student count for this class
    const classKey = `${session.grade}-${session.section}`;
    const studentCount = studentCountMap.get(classKey) || 0;
    
    // If attendance is taken, use attendance total; otherwise use class enrollment
    const totalStudents = attendance?.total || studentCount;
    
    classes[i] = enrichClass({
      session,
      status: 'upcoming',
      attendance: attendance ? {
        ...attendance,
        total: totalStudents, // Ensure total includes class size
      } : null,
      progress: 0,
      totalStudents, // Add total students to the class object
    }, currentMinutes, isToday);
  }
  const buildTime = performance.now() - buildStart;
  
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
    
    console.log('📊 Schedule built:', {
      classesCount: classes.length,
      stats: schedule.stats,
      totalTimeMs: totalTime.toFixed(2)
    });
    
    if (classes.length === 0) {
      console.warn('⚠️ No classes found! Check:');
      console.warn('   1. Does teacher have class_sessions for day', dayOfWeek, '?');
      console.warn('   2. Is teacher_id correct?', teacherId);
      console.warn('   3. Are class_sessions.is_active = true?');
    }
    
    return schedule;
  }, { teacherId, date: dateStr });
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
    const dayOfWeek = normalizedDate.getDay() as any;
    const cacheKey = `schedule:${teacherId}:${dayOfWeek}:${normalizedDate.toISOString().split('T')[0]}`;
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
