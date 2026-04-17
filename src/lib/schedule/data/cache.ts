/**
 * Schedule System - Cache Layer
 * In-memory caching with TTL and LRU eviction
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  hits: number;
}

interface CacheOptions {
  ttl: number; // Time to live in milliseconds
  maxSize: number; // Maximum number of entries
}

/**
 * Generic LRU cache with TTL
 * Thread-safe for Node.js single-threaded environment
 */
export class LRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private options: CacheOptions;

  constructor(options: Partial<CacheOptions> = {}) {
    this.options = {
      ttl: options.ttl || 60000, // 1 minute default
      maxSize: options.maxSize || 100,
    };
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if expired
    if (Date.now() - entry.timestamp > this.options.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    // Update hit count for LRU
    entry.hits++;
    
    return entry.data;
  }

  set(key: string, data: T): void {
    // Evict if at capacity
    if (this.cache.size >= this.options.maxSize) {
      this.evictLRU();
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      hits: 0,
    });
  }

  invalidate(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  private evictLRU(): void {
    let minHits = Infinity;
    let lruKey: string | null = null;
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.hits < minHits) {
        minHits = entry.hits;
        lruKey = key;
      }
    }
    
    if (lruKey) {
      this.cache.delete(lruKey);
    }
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.options.maxSize,
      ttl: this.options.ttl,
    };
  }
}

/**
 * Schedule cache instance
 * 5-minute TTL for schedule data
 */
export const scheduleCache = new LRUCache({
  ttl: 300000, // 5 minutes
  maxSize: 200,
});

/**
 * Attendance cache instance
 * 1-minute TTL for attendance data (more volatile)
 */
export const attendanceCache = new LRUCache({
  ttl: 60000, // 1 minute
  maxSize: 500,
});
