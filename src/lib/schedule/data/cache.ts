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
 * OPTIMIZED: Better eviction strategy, lazy cleanup
 */
export class LRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private accessOrder: string[] = []; // Track access order for true LRU
  private options: CacheOptions;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(options: Partial<CacheOptions> = {}) {
    this.options = {
      ttl: options.ttl || 60000, // 1 minute default
      maxSize: options.maxSize || 100,
    };
    
    // Start periodic cleanup in development
    if (process.env.NODE_ENV === 'development') {
      this.startCleanup();
    }
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if expired
    const now = Date.now();
    if (now - entry.timestamp > this.options.ttl) {
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
      return null;
    }
    
    // Update access order for true LRU
    this.updateAccessOrder(key);
    entry.hits++;
    
    return entry.data;
  }

  set(key: string, data: T): void {
    // Evict if at capacity
    if (this.cache.size >= this.options.maxSize && !this.cache.has(key)) {
      this.evictLRU();
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      hits: 0,
    });
    
    this.updateAccessOrder(key);
  }

  invalidate(key: string): void {
    this.cache.delete(key);
    this.removeFromAccessOrder(key);
  }

  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }

  private updateAccessOrder(key: string): void {
    // Remove from current position
    this.removeFromAccessOrder(key);
    // Add to end (most recently used)
    this.accessOrder.push(key);
  }

  private removeFromAccessOrder(key: string): void {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  private evictLRU(): void {
    // Evict least recently used (first in access order)
    if (this.accessOrder.length > 0) {
      const lruKey = this.accessOrder[0];
      this.cache.delete(lruKey);
      this.accessOrder.shift();
    }
  }

  private startCleanup(): void {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const keysToDelete: string[] = [];
      
      for (const [key, entry] of this.cache.entries()) {
        if (now - entry.timestamp > this.options.ttl) {
          keysToDelete.push(key);
        }
      }
      
      for (const key of keysToDelete) {
        this.cache.delete(key);
        this.removeFromAccessOrder(key);
      }
    }, 60000);
    
    // Don't prevent process from exiting
    this.cleanupInterval.unref();
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.options.maxSize,
      ttl: this.options.ttl,
      accessOrderLength: this.accessOrder.length,
    };
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.clear();
  }
}

/**
 * Schedule cache instance
 * 15-minute TTL for schedule data (schedules don't change during the day)
 */
export const scheduleCache = new LRUCache({
  ttl: 900000, // 15 minutes (increased from 5 for better hit rate)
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
