/**
 * Cache System - Main Export
 * Unified exports for the entire caching system
 */

// Configuration
export { CACHE_CONFIG } from './config';
export type { CacheKey } from './config';

// Memory Cache
export {
  getFromMemory,
  setInMemory,
  deleteFromMemory,
  clearMemoryCache,
  clearAllMemoryCaches,
  getMemoryCacheStats,
  hasInMemory,
  getMemoryKeys,
  pruneMemoryCache,
  pruneAllMemoryCaches,
} from './memory';
export type { CacheType } from './memory';

// IndexedDB Cache
export {
  getFromCache,
  getAllFromCache,
  putToCache,
  putManyToCache,
  deleteFromCache,
  clearStore,
  clearAllCaches,
  getCacheStats,
} from './idb';

// Cache Manager (Unified Interface)
export {
  getCached,
  getCachedMany,
  setCached,
  setCachedMany,
  deleteCached,
  invalidateCache,
  invalidateCaches,
  prefetchData,
  fetchWithCache,
  batchFetchWithCache,
} from './manager';
export type { CacheOptions } from './manager';

// React Query Configuration
export {
  createQueryClient,
  queryKeys,
  prefetchEssentialData,
  invalidateRelatedQueries,
  optimisticUpdate,
} from './react-query';

// Prefetch & Background Sync
export {
  prefetchOnLogin,
  prefetchDashboard,
  backgroundSync,
  startBackgroundSync,
} from './prefetch';
