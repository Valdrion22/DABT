/**
 * Memory Cache Layer (LRU)
 * Fast in-memory caching with automatic eviction
 */

import { LRUCache } from 'lru-cache';
import { CACHE_CONFIG } from './config';

// Create LRU caches for different data types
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
