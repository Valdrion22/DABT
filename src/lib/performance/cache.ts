/**
 * High-Performance Cache System
 * 
 * Implements aggressive caching strategies for sub-millisecond response times.
 * 
 * Performance Targets:
 * - Memory cache: <0.01ms access time
 * - IndexedDB cache: <1ms access time
 * - Network fallback: <50ms with retry
 */

// In-memory cache for instant access (faster than any database)
const memoryCache = new Map<string, { data: any; timestamp: number; ttl: number }>();

// Cache configuration
const CACHE_CONFIG = {
  // Ultra-short TTL for real-time data
  STUDENT_LIST: 30000, // 30 seconds
  ATTENDANCE_SESSION: 10000, // 10 seconds
  SCHEDULE: 60000, // 1 minute
  USER_PROFILE: 300000, // 5 minutes
  
  // Longer TTL for static data
  SCHOOL_CONFIG: 3600000, // 1 hour
  ROLES: 3600000, // 1 hour
};

/**
 * Fast memory cache with automatic expiration
 */
export class MemoryCache {
  /**
   * Get data from cache (sub-millisecond performance)
   */
  static get<T>(key: string): T | null {
    const cached = memoryCache.get(key);
    
    if (!cached) return null;
    
    // Check if expired
    if (Date.now() - cached.timestamp > cached.ttl) {
      memoryCache.delete(key);
      return null;
    }
    
    return cached.data as T;
  }
  
  /**
   * Set data in cache with TTL
   */
  static set<T>(key: string, data: T, ttl: number = 30000): void {
    memoryCache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
    
    // Prevent memory leaks - limit cache size
    if (memoryCache.size > 1000) {
      // Remove oldest entries
      const entries = Array.from(memoryCache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      entries.slice(0, 100).forEach(([key]) => memoryCache.delete(key));
    }
  }
  
  /**
   * Invalidate specific cache key
   */
  static invalidate(key: string): void {
    memoryCache.delete(key);
  }
  
  /**
   * Invalidate all cache entries matching pattern
   */
  static invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern);
    Array.from(memoryCache.keys())
      .filter(key => regex.test(key))
      .forEach(key => memoryCache.delete(key));
  }
  
  /**
   * Clear all cache
   */
  static clear(): void {
    memoryCache.clear();
  }
  
  /**
   * Get cache statistics
   */
  static getStats() {
    return {
      size: memoryCache.size,
      entries: Array.from(memoryCache.keys()),
    };
  }
}

/**
 * Prefetch data before it's needed (predictive loading)
 */
export async function prefetchAttendanceData(schoolId: string, teacherId: string) {
  // This runs in the background to warm up the cache
  const cacheKey = `attendance:${schoolId}:${teacherId}`;
  
  // Check if already cached
  if (MemoryCache.get(cacheKey)) return;
  
  try {
    // Fetch in background without blocking
    const response = await fetch('/api/attendance/schedule', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (response.ok) {
      const data = await response.json();
      MemoryCache.set(cacheKey, data, CACHE_CONFIG.SCHEDULE);
    }
  } catch (error) {
    // Silent fail - this is just prefetching
    console.debug('[prefetch] Failed to prefetch attendance data:', error);
  }
}

/**
 * Optimistic update with automatic rollback
 */
export class OptimisticUpdate<T> {
  private originalData: T;
  private updateFn: (data: T) => void;
  
  constructor(data: T, updateFn: (data: T) => void) {
    this.originalData = JSON.parse(JSON.stringify(data));
    this.updateFn = updateFn;
  }
  
  /**
   * Apply optimistic update immediately
   */
  apply(newData: T): void {
    this.updateFn(newData);
  }
  
  /**
   * Rollback to original data if operation fails
   */
  rollback(): void {
    this.updateFn(this.originalData);
  }
  
  /**
   * Commit the update (no rollback possible)
   */
  commit(): void {
    // Update is permanent
    this.originalData = {} as T;
  }
}

/**
 * Request deduplication - prevent duplicate API calls
 */
const pendingRequests = new Map<string, Promise<any>>();

export async function deduplicatedFetch<T>(
  key: string,
  fetchFn: () => Promise<T>
): Promise<T> {
  // Check if request is already in flight
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key) as Promise<T>;
  }
  
  // Start new request
  const promise = fetchFn().finally(() => {
    // Clean up after request completes
    pendingRequests.delete(key);
  });
  
  pendingRequests.set(key, promise);
  return promise;
}

/**
 * Batch multiple operations into single request
 */
export class BatchProcessor<T, R> {
  private queue: Array<{ item: T; resolve: (result: R) => void; reject: (error: any) => void }> = [];
  private timer: NodeJS.Timeout | null = null;
  private processFn: (items: T[]) => Promise<R[]>;
  private batchSize: number;
  private batchDelay: number;
  
  constructor(
    processFn: (items: T[]) => Promise<R[]>,
    batchSize: number = 50,
    batchDelay: number = 10
  ) {
    this.processFn = processFn;
    this.batchSize = batchSize;
    this.batchDelay = batchDelay;
  }
  
  /**
   * Add item to batch queue
   */
  add(item: T): Promise<R> {
    return new Promise((resolve, reject) => {
      this.queue.push({ item, resolve, reject });
      
      // Process immediately if batch is full
      if (this.queue.length >= this.batchSize) {
        this.flush();
      } else {
        // Schedule batch processing
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => this.flush(), this.batchDelay);
      }
    });
  }
  
  /**
   * Process all queued items
   */
  private async flush(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    
    if (this.queue.length === 0) return;
    
    const batch = this.queue.splice(0, this.batchSize);
    const items = batch.map(b => b.item);
    
    try {
      const results = await this.processFn(items);
      
      // Resolve all promises
      batch.forEach((b, index) => {
        b.resolve(results[index]);
      });
    } catch (error) {
      // Reject all promises
      batch.forEach(b => {
        b.reject(error);
      });
    }
  }
}

/**
 * Smart preloader - predicts what user will need next
 */
export class SmartPreloader {
  private static patterns = new Map<string, string[]>();
  
  /**
   * Learn user navigation patterns
   */
  static learn(from: string, to: string): void {
    const pattern = this.patterns.get(from) || [];
    pattern.push(to);
    
    // Keep only last 10 navigations
    if (pattern.length > 10) {
      pattern.shift();
    }
    
    this.patterns.set(from, pattern);
  }
  
  /**
   * Predict next page and preload
   */
  static predict(currentPage: string): string[] {
    const pattern = this.patterns.get(currentPage) || [];
    
    // Find most common next page
    const frequency = new Map<string, number>();
    pattern.forEach(page => {
      frequency.set(page, (frequency.get(page) || 0) + 1);
    });
    
    // Return top 3 predictions
    return Array.from(frequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([page]) => page);
  }
}

/**
 * Performance monitoring
 */
export class PerformanceMonitor {
  private static metrics = new Map<string, number[]>();
  
  /**
   * Record operation timing
   */
  static record(operation: string, duration: number): void {
    const timings = this.metrics.get(operation) || [];
    timings.push(duration);
    
    // Keep only last 100 measurements
    if (timings.length > 100) {
      timings.shift();
    }
    
    this.metrics.set(operation, timings);
  }
  
  /**
   * Get performance statistics
   */
  static getStats(operation: string) {
    const timings = this.metrics.get(operation) || [];
    
    if (timings.length === 0) {
      return { avg: 0, min: 0, max: 0, p50: 0, p95: 0, p99: 0 };
    }
    
    const sorted = [...timings].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    
    return {
      avg: sum / sorted.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
      count: sorted.length,
    };
  }
  
  /**
   * Get all metrics
   */
  static getAllStats() {
    const stats: Record<string, any> = {};
    
    this.metrics.forEach((_, operation) => {
      stats[operation] = this.getStats(operation);
    });
    
    return stats;
  }
}
