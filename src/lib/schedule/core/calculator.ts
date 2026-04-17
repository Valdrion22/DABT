/**
 * Schedule System - Schedule Calculator
 * Pure functions for schedule computations
 */

import type { ScheduleClass, DailySchedule, ClassStatus } from './types';
import { calculateStatus, calculateProgress, getCurrentMinutes } from './time';

/**
 * Enrich class with real-time status and progress
 * Pure function - no side effects
 */
export function enrichClass(
  cls: ScheduleClass,
  currentMinutes: number,
  isToday: boolean
): ScheduleClass {
  const status = calculateStatus(
    cls.session.period.time,
    currentMinutes,
    isToday
  );
  
  const progress = calculateProgress(
    cls.session.period.time,
    currentMinutes,
    status
  );
  
  return {
    ...cls,
    status,
    progress,
  };
}

/**
 * Calculate daily schedule statistics
 * Single pass through classes array
 */
export function calculateStats(classes: ScheduleClass[]) {
  let completed = 0;
  let current = 0;
  let upcoming = 0;
  let attendanceTaken = 0;
  
  for (const cls of classes) {
    if (cls.status === 'past') completed++;
    else if (cls.status === 'current') current++;
    else upcoming++;
    
    if (cls.attendance) attendanceTaken++;
  }
  
  return {
    total: classes.length,
    completed,
    current,
    upcoming,
    attendanceTaken,
  };
}

/**
 * Find current class
 * Returns null if no current class
 */
export function findCurrentClass(classes: ScheduleClass[]): ScheduleClass | null {
  for (const cls of classes) {
    if (cls.status === 'current') return cls;
  }
  return null;
}

/**
 * Find next upcoming class
 * Returns null if no upcoming classes
 */
export function findNextClass(classes: ScheduleClass[]): ScheduleClass | null {
  for (const cls of classes) {
    if (cls.status === 'upcoming') return cls;
  }
  return null;
}

/**
 * Filter classes by status
 */
export function filterByStatus(
  classes: ScheduleClass[],
  status: ClassStatus
): ScheduleClass[] {
  return classes.filter(cls => cls.status === status);
}

/**
 * Get classes needing attendance
 * Returns past and current classes without attendance
 */
export function getClassesNeedingAttendance(
  classes: ScheduleClass[]
): ScheduleClass[] {
  return classes.filter(
    cls => (cls.status === 'past' || cls.status === 'current') && !cls.attendance
  );
}

/**
 * Calculate completion percentage
 */
export function calculateCompletionPercentage(stats: {
  total: number;
  completed: number;
}): number {
  if (stats.total === 0) return 0;
  return (stats.completed / stats.total) * 100;
}
