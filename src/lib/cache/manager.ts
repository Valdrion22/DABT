/**
 * Cache Manager
 * Unified interface for multi-layer caching (Memory + IndexedDB)
 */

import { getFromMemory, setInMemory, deleteFromMemory, type CacheType } from './memory';
import {
  getFromCache as getFromIDB,
  getAllFromCache as getAllFromIDB,
  putToCache as putToIDB,
  putManyToCache as putManyToIDB,
  deleteFromCache as deleteFromIDB,
  clearStore as clearIDBStore,
} from './idb';
import { CACHE_CONFIG } from './config';

export interface CacheOptions {
  ttl?: number;
  skipMemory?: boolean;
  skipIDB?: boolean;
}

/**
 * Get data from cache (checks memory first, then IndexedDB)
 */
export async function getCached<T>(
  type: CacheType,
  key: string | number,
  options: CacheOptions = {}
): Promise<T | null> {
  const cacheKey = String(key);

  // Check memory cache first (fastest)
  if (!options.skipMemory) {
    const memoryData = getFromMemory<T>(type, cacheKey);
    if (memoryData !== undefined) {
      return memoryData;
    }
  }

  // Check IndexedDB (persistent)
  if (!options.skipIDB) {
    const ttl = options.ttl || CACHE_CONFIG.TTL.SEMI_STATIC;
    const idbData = await getFromIDB<T>(type, key, ttl);
    
    if (idbData) {
      // Populate memory cache for next access
      setInMemory(type, cacheKey, idbData, ttl);
      return idbData;
    }
  }

  return null;
}

/**
 * Get multiple items from cache by index
 */
export async function getCachedMany<T>(
  type: CacheType,
  indexName: string,
  indexValue: any,
  options: CacheOptions = {}
): Promise<T[] | null> {
  const cacheKey = `${indexName}-${indexValue}`;

  // Check memory cache first
  if (!options.skipMemory) {
    const memoryData = getFromMemory<T[]>(type, cacheKey);
    if (memoryData !== undefined) {
      return memoryData;
    }
  }

  // Check IndexedDB
  if (!options.skipIDB) {
    const ttl = options.ttl || CACHE_CONFIG.TTL.SEMI_STATIC;
    const idbData = await getAllFromIDB<T>(type, indexName, indexValue, ttl);
    
    if (idbData) {
      // Populate memory cache
      setInMemory(type, cacheKey, idbData, ttl);
      return idbData;
    }
  }

  return null;
}

/**
 * Set data in cache (both memory and IndexedDB)
 */
export async function setCached<T>(
  type: CacheType,
  key: string | number,
  data: T,
  options: CacheOptions = {}
): Promise<void> {
  const cacheKey = String(key);
  const ttl = options.ttl || CACHE_CONFIG.TTL.SEMI_STATIC;

  // Set in memory cache
  if (!options.skipMemory) {
    setInMemory(type, cacheKey, data, ttl);
  }

  // Set in IndexedDB
  if (!options.skipIDB) {
    await putToIDB(type, data, ttl);
  }
}

/**
 * Set multiple items in cache
 */
export async function setCachedMany<T>(
  type: CacheType,
  items: T[],
  indexName: string,
  indexValue: any,
  options: CacheOptions = {}
): Promise<void> {
  const cacheKey = `${indexName}-${indexValue}`;
  const ttl = options.ttl || CACHE_CONFIG.TTL.SEMI_STATIC;

  // Set in memory cache
  if (!options.skipMemory) {
    setInMemory(type, cacheKey, items, ttl);
  }

  // Set in IndexedDB
  if (!options.skipIDB) {
    await putManyToIDB(type, items, indexName, indexValue, ttl);
  }
}

/**
 * Delete from cache (both layers)
 */
export async function deleteCached(
  type: CacheType,
  key: string | number,
  options: CacheOptions = {}
): Promise<void> {
  const cacheKey = String(key);

  // Delete from memory
  if (!options.skipMemory) {
    deleteFromMemory(type, cacheKey);
  }

  // Delete from IndexedDB
  if (!options.skipIDB) {
    await deleteFromIDB(type, key);
  }
}

/**
 * Invalidate cache (clear specific type)
 */
export async function invalidateCache(type: CacheType): Promise<void> {
  const { clearMemoryCache } = await import('./memory');
  clearMemoryCache(type);
  await clearIDBStore(type);
}

/**
 * Invalidate multiple cache types
 */
export async function invalidateCaches(types: CacheType[]): Promise<void> {
  await Promise.all(types.map(type => invalidateCache(type)));
}

/**
 * Prefetch data and populate cache
 */
export async function prefetchData<T>(
  type: CacheType,
  fetchFn: () => Promise<T>,
  key: string,
  options: CacheOptions = {}
): Promise<T> {
  // Check if already cached
  const cached = await getCached<T>(type, key, options);
  if (cached) return cached;

  // Fetch fresh data
  const data = await fetchFn();

  // Cache it
  await setCached(type, key, data, options);

  return data;
}

/**
 * Fetch with cache fallback
 * Returns cached data immediately, then updates in background
 */
export async function fetchWithCache<T>(
  type: CacheType,
  key: string,
  fetchFn: () => Promise<T>,
  options: CacheOptions = {}
): Promise<{ data: T; fromCache: boolean }> {
  // Try to get from cache first
  const cached = await getCached<T>(type, key, options);

  if (cached) {
    // Return cached data immediately
    // Optionally refresh in background
    fetchFn().then(fresh => {
      setCached(type, key, fresh, options);
    }).catch(console.error);

    return { data: cached, fromCache: true };
  }

  // No cache, fetch fresh
  const fresh = await fetchFn();
  await setCached(type, key, fresh, options);

  return { data: fresh, fromCache: false };
}

/**
 * Batch fetch with caching
 */
export async function batchFetchWithCache<T>(
  type: CacheType,
  keys: string[],
  fetchFn: (missingKeys: string[]) => Promise<Map<string, T>>,
  options: CacheOptions = {}
): Promise<Map<string, T>> {
  const results = new Map<string, T>();
  const missingKeys: string[] = [];

  // Check cache for each key
  for (const key of keys) {
    const cached = await getCached<T>(type, key, options);
    if (cached) {
      results.set(key, cached);
    } else {
      missingKeys.push(key);
    }
  }

  // Fetch missing data
  if (missingKeys.length > 0) {
    const freshData = await fetchFn(missingKeys);

    // Cache and add to results
    for (const [key, data] of freshData.entries()) {
      await setCached(type, key, data, options);
      results.set(key, data);
    }
  }

  return results;
}
