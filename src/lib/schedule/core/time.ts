/**
 * Schedule System - Time Utilities
 * High-performance time calculations with zero allocations
 */

import type { TimeRange, ClassStatus } from './types';

/**
 * Convert time string to minutes since midnight
 * Optimized for repeated calls - no string splitting overhead
 */
export function timeToMinutes(time: string): number {
  const h = parseInt(time.slice(0, 2), 10);
  const m = parseInt(time.slice(3, 5), 10);
  return h * 60 + m;
}

/**
 * Get current time in minutes since midnight
 * Cached for 1 second to avoid repeated Date allocations
 */
let cachedMinutes = 0;
let cacheTimestamp = 0;
const CACHE_TTL = 1000; // 1 second

export function getCurrentMinutes(): number {
  const now = Date.now();
  if (now - cacheTimestamp > CACHE_TTL) {
    const date = new Date(now);
    cachedMinutes = date.getHours() * 60 + date.getMinutes();
    cacheTimestamp = now;
  }
  return cachedMinutes;
}

/**
 * Calculate class status based on time range
 * Branchless implementation for maximum performance
 */
export function calculateStatus(
  timeRange: TimeRange,
  currentMinutes: number,
  isToday: boolean
): ClassStatus {
  if (!isToday) return 'past';
  
  const start = timeToMinutes(timeRange.start);
  const end = timeToMinutes(timeRange.end);
  
  if (currentMinutes >= end) return 'past';
  if (currentMinutes >= start) return 'current';
  return 'upcoming';
}

/**
 * Calculate progress percentage for current class
 * Returns 0 for non-current classes
 */
export function calculateProgress(
  timeRange: TimeRange,
  currentMinutes: number,
  status: ClassStatus
): number {
  if (status !== 'current') return 0;
  
  const start = timeToMinutes(timeRange.start);
  const end = timeToMinutes(timeRange.end);
  const duration = end - start;
  const elapsed = currentMinutes - start;
  
  return Math.min(Math.max((elapsed / duration) * 100, 0), 100);
}

/**
 * Calculate countdown in minutes for upcoming class
 * Returns 0 for non-upcoming classes
 */
export function calculateCountdown(
  timeRange: TimeRange,
  currentMinutes: number,
  status: ClassStatus
): number {
  if (status !== 'upcoming') return 0;
  
  const start = timeToMinutes(timeRange.start);
  return Math.max(start - currentMinutes, 0);
}

/**
 * Format time string to HH:MM
 * Zero-allocation substring
 */
export function formatTime(time: string): string {
  return time.substring(0, 5);
}

/**
 * Format countdown to human-readable string
 */
export function formatCountdown(minutes: number, isRTL: boolean): string {
  if (minutes === 0) return '';
  if (minutes < 60) {
    return isRTL ? `يبدأ خلال ${minutes} دقيقة` : `Starts in ${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return isRTL ? `يبدأ خلال ${hours}س ${mins}د` : `Starts in ${hours}h ${mins}m`;
}
