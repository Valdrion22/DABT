/**
 * React Query Configuration
 * Optimized settings for minimal Supabase requests
 */

import { QueryClient, type DefaultOptions } from '@tanstack/react-query';
import { CACHE_CONFIG } from './config';

/**
 * Default query options optimized for caching
 */
const queryConfig: DefaultOptions = {
  queries: {
    // Stale time - how long before data is considered stale (EXTREME)
    staleTime: 60 * 60 * 1000, // 60 minutes - almost never refetch
    
    // Cache time - how long to keep unused data in cache (EXTREME)
    gcTime: 4 * 60 * 60 * 1000, // 4 hours - keep data very long
    
    // Retry configuration (REDUCED for faster failures)
    retry: 1, // Only retry once
    retryDelay: 500, // Faster retry
    
    // Refetch configuration (DISABLED - rely on realtime)
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnReconnect: false,   // Don't refetch on reconnect (use cache)
    refetchOnMount: false,       // Don't refetch on mount (use cache)
    refetchInterval: false,      // NEVER poll
    refetchIntervalInBackground: false, // NEVER poll in background
    
    // Network mode
    networkMode: 'online',
    
    // Structural sharing (reduces re-renders)
    structuralSharing: true,
    
    // INSTANT LOADING: Show cached data immediately
    placeholderData: (previousData: any) => previousData, // Keep showing old data while fetching
  },
  mutations: {
    // Retry mutations once
    retry: 1,
    retryDelay: 1000,
    
    // Network mode
    networkMode: 'online',
  },
};

/**
 * Create optimized Query Client
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: queryConfig,
  });
}

/**
 * Query key factories for consistent cache keys
 */
export const queryKeys = {
  // Students
  students: {
    all: (schoolId: string) => ['students', schoolId] as const,
    list: (schoolId: string, filters?: any) => ['students', schoolId, 'list', filters] as const,
    detail: (id: number) => ['students', 'detail', id] as const,
    search: (query: string) => ['students', 'search', query] as const,
    byClass: (grade: string, section: string) => ['students', 'class', grade, section] as const,
  },

  // Teachers
  teachers: {
    all: (schoolId: string) => ['teachers', schoolId] as const,
    list: (schoolId: string, filters?: any) => ['teachers', schoolId, 'list', filters] as const,
    detail: (id: number) => ['teachers', 'detail', id] as const,
    schedule: (teacherId: number, date?: string) => ['teachers', teacherId, 'schedule', date] as const,
  },

  // Classes
  classes: {
    all: (schoolId: string) => ['classes', schoolId] as const,
    list: (schoolId: string) => ['classes', schoolId, 'list'] as const,
    detail: (id: number) => ['classes', 'detail', id] as const,
  },

  // Behavior
  behavior: {
    all: (schoolId: string) => ['behavior', schoolId] as const,
    queue: (schoolId: string, status?: string[]) => ['behavior', schoolId, 'queue', status] as const,
    detail: (id: string) => ['behavior', 'detail', id] as const,
    student: (studentId: number) => ['behavior', 'student', studentId] as const,
    types: (schoolId: string) => ['behavior', schoolId, 'types'] as const,
  },

  // Exits
  exits: {
    all: (schoolId: string) => ['exits', schoolId] as const,
    list: (schoolId: string, status?: string) => ['exits', schoolId, 'list', status] as const,
    detail: (id: string) => ['exits', 'detail', id] as const,
    student: (studentId: number) => ['exits', 'student', studentId] as const,
    destinations: (schoolId: string) => ['exits', schoolId, 'destinations'] as const,
  },

  // Attendance
  attendance: {
    all: (schoolId: string) => ['attendance', schoolId] as const,
    logs: (schoolId: string, date?: string) => ['attendance', schoolId, 'logs', date] as const,
    student: (studentId: number, date?: string) => ['attendance', 'student', studentId, date] as const,
    class: (grade: string, section: string, date?: string) => ['attendance', 'class', grade, section, date] as const,
  },

  // Dashboard
  dashboard: {
    stats: (role: string, schoolId: string) => ['dashboard', role, schoolId, 'stats'] as const,
    activity: (schoolId: string, limit?: number) => ['dashboard', schoolId, 'activity', limit] as const,
  },

  // Settings (static data)
  settings: {
    subjects: (schoolId: string) => ['settings', schoolId, 'subjects'] as const,
    destinations: (schoolId: string) => ['settings', schoolId, 'destinations'] as const,
    incidentTypes: (schoolId: string) => ['settings', schoolId, 'incident-types'] as const,
  },

  // User
  user: {
    current: () => ['user', 'current'] as const,
    profile: (userId: string) => ['user', 'profile', userId] as const,
    school: () => ['user', 'school'] as const,
  },
} as const;

/**
 * Prefetch queries on app load
 */
export async function prefetchEssentialData(
  queryClient: QueryClient,
  schoolId: string,
  role: string
) {
  const prefetchPromises: Promise<any>[] = [];

  // Prefetch based on role
  if (role === 'teacher' || role === 'principal') {
    // Prefetch dashboard stats
    prefetchPromises.push(
      queryClient.prefetchQuery({
        queryKey: queryKeys.dashboard.stats(role, schoolId),
        staleTime: CACHE_CONFIG.STALE_TIME.REALTIME,
      })
    );

    // Prefetch students
    prefetchPromises.push(
      queryClient.prefetchQuery({
        queryKey: queryKeys.students.all(schoolId),
        staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
      })
    );

    // Prefetch classes
    prefetchPromises.push(
      queryClient.prefetchQuery({
        queryKey: queryKeys.classes.all(schoolId),
        staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
      })
    );
  }

  // Wait for all prefetches
  await Promise.allSettled(prefetchPromises);
}

/**
 * Invalidate related queries after mutation
 */
export function invalidateRelatedQueries(
  queryClient: QueryClient,
  type: 'student' | 'teacher' | 'behavior' | 'exit' | 'attendance',
  schoolId: string
) {
  switch (type) {
    case 'student':
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all(schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('teacher', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('principal', schoolId) });
      break;

    case 'behavior':
      queryClient.invalidateQueries({ queryKey: queryKeys.behavior.all(schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('teacher', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('principal', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.activity(schoolId) });
      break;

    case 'exit':
      queryClient.invalidateQueries({ queryKey: queryKeys.exits.all(schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('teacher', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('principal', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.activity(schoolId) });
      break;

    case 'attendance':
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all(schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('teacher', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('principal', schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.activity(schoolId) });
      break;

    case 'teacher':
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers.all(schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats('principal', schoolId) });
      break;
  }
}

/**
 * Optimistic update helper
 */
export function optimisticUpdate<T>(
  queryClient: QueryClient,
  queryKey: readonly unknown[],
  updater: (old: T | undefined) => T
) {
  // Cancel outgoing refetches
  queryClient.cancelQueries({ queryKey });

  // Snapshot previous value
  const previousData = queryClient.getQueryData<T>(queryKey);

  // Optimistically update
  queryClient.setQueryData<T>(queryKey, updater);

  // Return rollback function
  return () => {
    queryClient.setQueryData(queryKey, previousData);
  };
}
