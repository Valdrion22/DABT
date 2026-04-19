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

  // Cache TTL (Time To Live) in milliseconds
  TTL: {
    STATIC: 24 * 60 * 60 * 1000,      // 24 hours - rarely changes (subjects, destinations)
    SEMI_STATIC: 60 * 60 * 1000,      // 1 hour - changes occasionally (students, teachers, schedules)
    DYNAMIC: 5 * 60 * 1000,           // 5 minutes - changes frequently (incidents, exits)
    REALTIME: 30 * 1000,              // 30 seconds - real-time data (dashboard stats)
  },

  // Smart invalidation - track data modifications
  SMART_INVALIDATION: {
    ENABLED: true,
    TRACK_MODIFICATIONS: true,        // Track all data changes
    AUTO_INVALIDATE: true,            // Auto-invalidate related caches
  },

  // React Query stale times (when to refetch in background)
  STALE_TIME: {
    STATIC: 60 * 60 * 1000,           // 1 hour
    SEMI_STATIC: 10 * 60 * 1000,      // 10 minutes
    DYNAMIC: 2 * 60 * 1000,           // 2 minutes
    REALTIME: 30 * 1000,              // 30 seconds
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
