/**
 * Cache Configuration
 * Centralized cache settings for optimal performance
 */

export const CACHE_CONFIG = {
  // Memory cache sizes (LRU)
  MEMORY: {
    STUDENTS: 500,      // Max 500 students in memory
    TEACHERS: 100,      // Max 100 teachers
    CLASSES: 50,        // Max 50 classes
    INCIDENTS: 200,     // Max 200 incidents
    EXITS: 200,         // Max 200 exits
    ATTENDANCE: 500,    // Max 500 attendance records
  },

  // Cache TTL (Time To Live) in milliseconds - EXTREME for <10 req/hour
  TTL: {
    STATIC: 7 * 24 * 60 * 60 * 1000,  // 7 days - never changes (subjects, destinations)
    SEMI_STATIC: 24 * 60 * 60 * 1000, // 24 hours - students/teachers (was 4 hours)
    SCHEDULE: 4 * 60 * 60 * 1000,     // 4 hours - schedules (was 60 min)
    DYNAMIC: 2 * 60 * 60 * 1000,      // 2 hours - incidents/exits (was 30 min)
    REALTIME: 60 * 60 * 1000,         // 60 minutes - dashboard stats (was 10 min)
  },

  // Smart invalidation - track data modifications
  SMART_INVALIDATION: {
    ENABLED: true,
    TRACK_MODIFICATIONS: true,        // Track all data changes
    AUTO_INVALIDATE: true,            // Auto-invalidate related caches
  },

  // React Query stale times (when to refetch in background) - EXTREME
  STALE_TIME: {
    STATIC: 24 * 60 * 60 * 1000,      // 24 hours
    SEMI_STATIC: 60 * 60 * 1000,      // 60 minutes (increased from 15)
    DYNAMIC: 30 * 60 * 1000,          // 30 minutes (increased from 5)
    REALTIME: 5 * 60 * 1000,          // 5 minutes (increased from 1)
  },

  // IndexedDB settings
  IDB: {
    NAME: 'dabt-cache',
    VERSION: 1,
    STORES: {
      STUDENTS: 'students',
      TEACHERS: 'teachers',
      CLASSES: 'classes',
      INCIDENTS: 'incidents',
      EXITS: 'exits',
      ATTENDANCE: 'attendance',
      METADATA: 'metadata',
    },
  },

  // Prefetch settings
  PREFETCH: {
    ENABLED: true,
    ON_LOGIN: ['students', 'teachers', 'classes', 'subjects', 'destinations'],
    ON_DASHBOARD: ['dashboard-stats', 'recent-activity'],
  },

  // Background sync
  SYNC: {
    ENABLED: true,
    INTERVAL: 5 * 60 * 1000,          // Sync every 5 minutes
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,                // 1 second
  },
} as const;

export type CacheKey = keyof typeof CACHE_CONFIG.MEMORY;
