/**
 * Performance Budgets and Configuration
 * Centralized performance settings for the application
 */

export const PERFORMANCE_BUDGETS = {
  // React Query cache times
  STALE_TIME: 30000, // 30 seconds - data considered fresh
  GC_TIME: 300000, // 5 minutes - garbage collection time
  
  // API timeouts
  API_TIMEOUT: 10000, // 10 seconds
  
  // Batch sizes
  MAX_BATCH_SIZE: 50,
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  
  // Debounce/Throttle
  SEARCH_DEBOUNCE: 300, // 300ms
  SCROLL_THROTTLE: 100, // 100ms
  
  // Cache keys
  CACHE_KEYS: {
    DASHBOARD_STATS: 'dashboard-stats',
    DASHBOARD_ACTIVITY: 'dashboard-activity',
    SCHEDULE: 'schedule',
    STUDENTS: 'students',
    ATTENDANCE: 'attendance',
  },
} as const;

export const QUERY_DEFAULTS = {
  retry: 2,
  retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000),
  staleTime: PERFORMANCE_BUDGETS.STALE_TIME,
  gcTime: PERFORMANCE_BUDGETS.GC_TIME,
} as const;
