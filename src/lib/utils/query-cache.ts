/**
 * Query Result Caching
 * LRU cache for frequently accessed data
 */

// @ts-ignore - lru-cache doesn't have types
import { LRUCache } from 'lru-cache';

interface CacheOptions {
  max?: number;
  ttl?: number; // milliseconds
}

/**
 * Create a typed LRU cache
 */
export function createQueryCache<K, V>(options: CacheOptions = {}) {
  return new LRUCache<K, V>({
    max: options.max || 100,
    ttl: options.ttl || 1000 * 60 * 5, // 5 minutes default
  });
}

/**
 * Student cache (per school)
 */
export const studentCache = createQueryCache<string, any[]>({
  max: 50,
  ttl: 1000 * 60 * 10, // 10 minutes
});

/**
 * Attendance cache (per date)
 */
export const attendanceCache = createQueryCache<string, any[]>({
  max: 30,
  ttl: 1000 * 60 * 5, // 5 minutes
});

/**
 * Generic cached fetch function
 */
export async function fetchCached<T>(
  cache: LRUCache<string, T>,
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  // Check cache first
  if (cache.has(key)) {
    return cache.get(key)!;
  }

  // Fetch and cache
  const data = await fetcher();
  cache.set(key, data);

  return data;
}

/**
 * Clear all caches
 */
export function clearAllCaches() {
  studentCache.clear();
  attendanceCache.clear();
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
  return {
    students: {
      size: studentCache.size,
      max: studentCache.max,
    },
    attendance: {
      size: attendanceCache.size,
      max: attendanceCache.max,
    },
  };
}
