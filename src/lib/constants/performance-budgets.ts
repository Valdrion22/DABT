/**
 * Performance Budgets
 * 
 * Hard limits for navigation and rendering performance.
 * Any metric exceeding these values is a bug.
 */

export const PERFORMANCE_BUDGETS = {
  // Navigation timing (milliseconds)
  LOGIN_SUBMIT_TO_URL_CHANGE: {
    target: 150,
    hardLimit: 400,
  },
  URL_CHANGE_TO_FIRST_PAINT: {
    target: 250,
    hardLimit: 700,
  },
  NAV_CLICK_TO_SKELETON: {
    target: 100,
    hardLimit: 250,
  },
  NAV_CLICK_TO_DATA_CACHED: {
    target: 50,
    hardLimit: 200,
  },
  NAV_CLICK_TO_DATA_FRESH: {
    target: 500,
    hardLimit: 1500,
  },
  
  // Dev mode
  DEV_FIRST_COMPILE: {
    target: 2000,
    hardLimit: 5000,
  },
  
  // Bundle sizes (bytes, gzipped)
  ROUTE_BUNDLE_SIZE: {
    target: 60 * 1024, // 60kb
    hardLimit: 120 * 1024, // 120kb
  },
  
  // React Query cache times (milliseconds)
  STALE_TIME: 30_000, // 30s — data considered fresh
  GC_TIME: 5 * 60_000, // 5min — keep in cache when unmounted
  
  // Prefetch timing
  PREFETCH_ON_MOUNT_DELAY: 500, // Wait 500ms after mount to prefetch
  PREFETCH_ON_HOVER_DELAY: 0, // Immediate on hover
} as const;

export type PerformanceBudget = keyof typeof PERFORMANCE_BUDGETS;
