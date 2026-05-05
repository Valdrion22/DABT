/**
 * Instant Data Hooks
 * Pure synchronous hooks that return data in <1ms
 * NO async operations, NO suspense, NO loading states
 */

'use client';

import { useSyncExternalStore } from 'react';
import { memoryCache, CACHE_KEYS } from '@/lib/cache/memory';

/**
 * Create a sync external store for instant cache access
 */
function createInstantStore<T>(cacheKey: string) {
  return {
    subscribe: (callback: () => void) => {
      return () => {};
    },
    getSnapshot: (): T | null => {
      return memoryCache.get<T>(cacheKey);
    },
    getServerSnapshot: (): T | null => {
      return null;
    },
  };
}

/**
 * Get students instantly (<1ms)
 */
export function useInstantStudents(schoolId?: string) {
  const cacheKey = schoolId ? CACHE_KEYS.STUDENTS(schoolId) : '';
  
  const store = createInstantStore<any>(cacheKey);
  const data = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  
  return {
    data: data || null,
    isLoading: false,
    fromCache: !!data,
  };
}

/**
 * Alias for backward compatibility
 */
export const useCachedStudent = useInstantStudents;

/**
 * Get teachers instantly (<1ms)
 */
export function useInstantTeachers(schoolId?: string) {
  const cacheKey = schoolId ? CACHE_KEYS.TEACHERS(schoolId) : '';
  
  const store = createInstantStore<any[]>(cacheKey);
  const data = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  
  return {
    data: data || [],
    isLoading: false,
    fromCache: !!data,
  };
}

/**
 * Get dashboard stats instantly (<1ms)
 */
export function useInstantDashboardStats(schoolId?: string) {
  const cacheKey = schoolId ? CACHE_KEYS.DASHBOARD_STATS(schoolId) : '';
  
  const store = createInstantStore<any[]>(cacheKey);
  const data = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  
  return {
    data: data || [],
    isLoading: false,
    fromCache: !!data,
  };
}

/**
 * Get exit destinations instantly (<1ms)
 */
export function useInstantExitDestinations(schoolId?: string) {
  const cacheKey = schoolId ? CACHE_KEYS.EXIT_DESTINATIONS(schoolId) : '';
  
  const store = createInstantStore<any[]>(cacheKey);
  const data = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  
  return {
    data: data || [],
    isLoading: false,
    fromCache: !!data,
  };
}

/**
 * Direct synchronous access (for non-React contexts)
 */
export const instantData = {
  getStudents: (schoolId: string) => memoryCache.get<any[]>(CACHE_KEYS.STUDENTS(schoolId)) || [],
  getStudent: (studentId: number) => memoryCache.get<any>(CACHE_KEYS.STUDENT(studentId)),
  getTeachers: (schoolId: string) => memoryCache.get<any[]>(CACHE_KEYS.TEACHERS(schoolId)) || [],
  getSchedules: (teacherId: number) => memoryCache.get<any[]>(CACHE_KEYS.SCHEDULES(teacherId)) || [],
  getDashboardStats: (schoolId: string) => memoryCache.get<any>(CACHE_KEYS.DASHBOARD_STATS(schoolId)),
  getBehaviorCategories: (schoolId: string) => memoryCache.get<any[]>(CACHE_KEYS.BEHAVIOR_CATEGORIES(schoolId)) || [],
  getExitDestinations: (schoolId: string) => memoryCache.get<any[]>(CACHE_KEYS.EXIT_DESTINATIONS(schoolId)) || [],
};
