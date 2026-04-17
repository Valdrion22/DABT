/**
 * Schedule System - Public API
 * Clean barrel export for consumers
 */

// Core types
export type {
  DayOfWeek,
  ClassStatus,
  PeriodType,
  TimeRange,
  SchedulePeriod,
  ClassSession,
  AttendanceSnapshot,
  ScheduleClass,
  DailySchedule,
} from './core/types';

// Time utilities
export {
  timeToMinutes,
  getCurrentMinutes,
  calculateStatus,
  calculateProgress,
  calculateCountdown,
  formatTime,
  formatCountdown,
} from './core/time';

// Calculator functions
export {
  enrichClass,
  calculateStats,
  findCurrentClass,
  findNextClass,
  filterByStatus,
  getClassesNeedingAttendance,
  calculateCompletionPercentage,
} from './core/calculator';

// Service layer
export {
  getDailySchedule,
  invalidateScheduleCache,
  invalidateAttendanceCache,
} from './service/schedule-service';

// Cache (for advanced usage)
export { scheduleCache, attendanceCache } from './data/cache';
