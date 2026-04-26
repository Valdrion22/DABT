/**
 * Memory Cache Layer
 * Pure synchronous in-memory cache for <1ms access
 * Uses JavaScript Map for O(1) lookup performance
 */

import { LRUCache } from 'lru-cache';
import { CACHE_CONFIG } from './config';

// Legacy LRU caches (kept for backward compatibility)
const caches = {
  students: new LRUCache<string, any>({
    max: CACHE_CONFIG.MEMORY.STUDENTS,
    ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
  }),
  teachers: new LRUCache<string, any>({
    max: CACHE_CONFIG.MEMORY.TEACHERS,
    ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
  }),
  classes: new LRUCache<string, any>({
    max: CACHE_CONFIG.MEMORY.CLASSES,
    ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
  }),
  incidents: new LRUCache<string, any>({
    max: CACHE_CONFIG.MEMORY.INCIDENTS,
    ttl: CACHE_CONFIG.TTL.DYNAMIC,
  }),
  exits: new LRUCache<string, any>({
    max: CACHE_CONFIG.MEMORY.EXITS,
    ttl: CACHE_CONFIG.TTL.DYNAMIC,
  }),
  attendance: new LRUCache<string, any>({
    max: CACHE_CONFIG.MEMORY.ATTENDANCE,
    ttl: CACHE_CONFIG.TTL.DYNAMIC,
  }),
  stats: new LRUCache<string, any>({
    max: 50,
    ttl: CACHE_CONFIG.TTL.REALTIME,
  }),
  static: new LRUCache<string, any>({
    max: 100,
    ttl: CACHE_CONFIG.TTL.STATIC,
  }),
};

export type CacheType = keyof typeof caches;

// ============================================================================
// NEW: Pure Synchronous Memory Cache (<1ms access)
// ============================================================================

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class MemoryCache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private static instance: MemoryCache;

  private constructor() {}

  static getInstance(): MemoryCache {
    if (!MemoryCache.instance) {
      MemoryCache.instance = new MemoryCache();
    }
    return MemoryCache.instance;
  }

  set<T>(key: string, data: T, ttl: number = 60000): void {
    this.cache.set(key, { data, timestamp: Date.now(), ttl });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data as T;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  keys(): string[] {
    return Array.from(this.cache.keys());
  }
}

// Export singleton
export const memoryCache = MemoryCache.getInstance();

// Cache keys
export const CACHE_KEYS = {
  STUDENTS: (schoolId: string) => `students:${schoolId}`,
  STUDENT: (id: number) => `student:${id}`,
  TEACHERS: (schoolId: string) => `teachers:${schoolId}`,
  SCHEDULES: (teacherId: number) => `schedules:${teacherId}`,
  DASHBOARD_STATS: (schoolId: string) => `stats:${schoolId}`,
  RECENT_ACTIVITY: (schoolId: string) => `activity:${schoolId}`,
  BEHAVIOR_CATEGORIES: (schoolId: string) => `behavior-categories:${schoolId}`,
  EXIT_DESTINATIONS: (schoolId: string) => `exit-destinations:${schoolId}`,
  CURRENT_CLASS: (teacherId: number) => `current-class:${teacherId}`,
} as const;

// TTL constants
export const CACHE_TTL = {
  STATIC: 24 * 60 * 60 * 1000,
  SEMI_STATIC: 60 * 60 * 1000,
  DYNAMIC: 5 * 60 * 1000,
  REALTIME: 30 * 1000,
} as const;

// ============================================================================
// Legacy LRU Cache Functions (backward compatibility)
// ============================================================================

/**
 * Get from memory cache
 */
export function getFromMemory<T>(type: CacheType, key: string): T | undefined {
  return caches[type].get(key);
}

/**
 * Set in memory cache
 */
export function setInMemory<T>(type: CacheType, key: string, value: T, ttl?: number): void {
  if (ttl) {
    caches[type].set(key, value, { ttl });
  } else {
    caches[type].set(key, value);
  }
}

/**
 * Delete from memory cache
 */
export function deleteFromMemory(type: CacheType, key: string): void {
  caches[type].delete(key);
}

/**
 * Clear specific cache
 */
export function clearMemoryCache(type: CacheType): void {
  caches[type].clear();
}

/**
 * Clear all memory caches
 */
export function clearAllMemoryCaches(): void {
  Object.values(caches).forEach(cache => cache.clear());
}

/**
 * Get cache statistics
 */
export function getMemoryCacheStats() {
  return Object.entries(caches).map(([type, cache]) => ({
    type,
    size: cache.size,
    max: cache.max,
    usage: cache.size / (cache.max || 1),
  }));
}

/**
 * Check if key exists in cache
 */
export function hasInMemory(type: CacheType, key: string): boolean {
  return caches[type].has(key);
}

/**
 * Get all keys from cache
 */
export function getMemoryKeys(type: CacheType): string[] {
  return Array.from(caches[type].keys());
}

/**
 * Prune expired entries
 */
export function pruneMemoryCache(type: CacheType): void {
  caches[type].purgeStale();
}

/**
 * Prune all caches
 */
export function pruneAllMemoryCaches(): void {
  Object.values(caches).forEach(cache => cache.purgeStale());
}
