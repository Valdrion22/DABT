/**
 * Redis Cache Layer
 * 
 * Multi-tier caching strategy:
 * L1: In-memory (fastest, smallest)
 * L2: Redis (fast, distributed)
 * L3: Database (slowest, source of truth)
 */

import { Redis } from '@upstash/redis';
import { LRUCache } from 'lru-cache';

// L1: In-memory cache
const memoryCache = new LRUCache<string, any>({
  max: 1000, // Maximum 1000 items
  ttl: 1000 * 60 * 5, // 5 minutes
  updateAgeOnGet: true,
  updateAgeOnHas: true,
});

// L2: Redis cache
let redisClient: Redis | null = null;

function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redisClient;
}

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  useMemoryCache?: boolean; // Use L1 cache
  useRedisCache?: boolean; // Use L2 cache
}

interface CacheStats {
  memoryHits: number;
  memoryMisses: number;
  redisHits: number;
  redisMisses: number;
  dbHits: number;
}

const stats: CacheStats = {
  memoryHits: 0,
  memoryMisses: 0,
  redisHits: 0,
  redisMisses: 0,
  dbHits: 0,
};

/**
 * Get data from cache or fetch from source
 */
export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const {
    ttl = 300, // Default 5 minutes
    useMemoryCache = true,
    useRedisCache = true,
  } = options;

  // Try L1 cache (memory)
  if (useMemoryCache) {
    const memCached = memoryCache.get(key);
    if (memCached !== undefined) {
      stats.memoryHits++;
      return memCached as T;
    }
    stats.memoryMisses++;
  }

  // Try L2 cache (Redis)
  if (useRedisCache) {
    try {
      const redis = getRedisClient();
      const redisCached = await redis.get(key);
      if (redisCached !== null) {
        stats.redisHits++;
        // Populate L1 cache
        if (useMemoryCache) {
          memoryCache.set(key, redisCached);
        }
        return redisCached as T;
      }
      stats.redisMisses++;
    } catch (error) {
      console.error('Redis cache error:', error);
      // Continue to database if Redis fails
    }
  }

  // Fetch from source (L3 - database)
  stats.dbHits++;
  const data = await fetcher();

  // Populate caches
  if (useRedisCache) {
    try {
      const redis = getRedisClient();
      await redis.setex(key, ttl, JSON.stringify(data));
    } catch (error) {
      console.error('Redis set error:', error);
    }
  }

  if (useMemoryCache) {
    memoryCache.set(key, data);
  }

  return data;
}

/**
 * Set cache value
 */
export async function setCache(
  key: string,
  value: any,
  ttl: number = 300
): Promise<void> {
  // Set in memory cache
  memoryCache.set(key, value);

  // Set in Redis
  try {
    const redis = getRedisClient();
    await redis.setex(key, ttl, JSON.stringify(value));
  } catch (error) {
    console.error('Redis set error:', error);
  }
}

/**
 * Invalidate cache
 */
export async function invalidateCache(pattern: string): Promise<void> {
  // Clear from memory cache
  for (const key of memoryCache.keys()) {
    if (key.includes(pattern)) {
      memoryCache.delete(key);
    }
  }

  // Clear from Redis
  try {
    const redis = getRedisClient();
    const keys = await redis.keys(`*${pattern}*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Redis invalidation error:', error);
  }
}

/**
 * Invalidate multiple cache patterns
 */
export async function invalidateCachePatterns(
  patterns: string[]
): Promise<void> {
  await Promise.all(patterns.map((pattern) => invalidateCache(pattern)));
}

/**
 * Clear all caches
 */
export async function clearAllCaches(): Promise<void> {
  // Clear memory cache
  memoryCache.clear();

  // Clear Redis cache
  try {
    const redis = getRedisClient();
    await redis.flushdb();
  } catch (error) {
    console.error('Redis flush error:', error);
  }
}

/**
 * Get cache statistics
 */
export function getCacheStats(): CacheStats & {
  memorySize: number;
  memoryHitRate: number;
  redisHitRate: number;
  overallHitRate: number;
} {
  const totalRequests =
    stats.memoryHits +
    stats.memoryMisses +
    stats.redisHits +
    stats.redisMisses +
    stats.dbHits;

  const memoryHitRate =
    stats.memoryHits / (stats.memoryHits + stats.memoryMisses) || 0;
  const redisHitRate =
    stats.redisHits / (stats.redisHits + stats.redisMisses) || 0;
  const overallHitRate =
    (stats.memoryHits + stats.redisHits) / totalRequests || 0;

  return {
    ...stats,
    memorySize: memoryCache.size,
    memoryHitRate: Math.round(memoryHitRate * 100),
    redisHitRate: Math.round(redisHitRate * 100),
    overallHitRate: Math.round(overallHitRate * 100),
  };
}

/**
 * Reset cache statistics
 */
export function resetCacheStats(): void {
  stats.memoryHits = 0;
  stats.memoryMisses = 0;
  stats.redisHits = 0;
  stats.redisMisses = 0;
  stats.dbHits = 0;
}

/**
 * Cache key builders for common patterns
 */
export const CacheKeys = {
  student: (id: string) => `student:${id}`,
  studentsBySchool: (schoolId: string) => `students:school:${schoolId}`,
  studentsBySection: (sectionId: string) => `students:section:${sectionId}`,
  attendance: (sessionId: string) => `attendance:session:${sessionId}`,
  attendanceByStudent: (studentId: string, date: string) =>
    `attendance:student:${studentId}:${date}`,
  behavior: (studentId: string) => `behavior:student:${studentId}`,
  exits: (studentId: string) => `exits:student:${studentId}`,
  schedule: (teacherId: string, date: string) =>
    `schedule:teacher:${teacherId}:${date}`,
  dashboard: (schoolId: string, date: string) =>
    `dashboard:school:${schoolId}:${date}`,
};

/**
 * Cache invalidation patterns for common operations
 */
export const InvalidationPatterns = {
  student: (studentId: string) => [
    `student:${studentId}`,
    `students:`,
    `attendance:student:${studentId}`,
    `behavior:student:${studentId}`,
    `exits:student:${studentId}`,
  ],
  attendance: (sessionId: string, studentId: string) => [
    `attendance:session:${sessionId}`,
    `attendance:student:${studentId}`,
    `dashboard:`,
  ],
  behavior: (studentId: string) => [
    `behavior:student:${studentId}`,
    `student:${studentId}`,
    `dashboard:`,
  ],
  exit: (studentId: string) => [
    `exits:student:${studentId}`,
    `student:${studentId}`,
    `dashboard:`,
  ],
};

/**
 * Batch cache operations
 */
export async function batchGetCached<T>(
  keys: string[],
  fetcher: (missingKeys: string[]) => Promise<Map<string, T>>,
  options: CacheOptions = {}
): Promise<Map<string, T>> {
  const result = new Map<string, T>();
  const missingKeys: string[] = [];

  // Try to get from cache
  for (const key of keys) {
    const cached = memoryCache.get(key);
    if (cached !== undefined) {
      result.set(key, cached as T);
    } else {
      missingKeys.push(key);
    }
  }

  // Fetch missing keys
  if (missingKeys.length > 0) {
    const fetched = await fetcher(missingKeys);
    for (const [key, value] of fetched.entries()) {
      result.set(key, value);
      await setCache(key, value, options.ttl);
    }
  }

  return result;
}
