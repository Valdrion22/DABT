/**
 * Cache Testing Utilities
 * Use these functions to test and verify caching performance
 */

import { getCacheStats } from './idb';
import { getMemoryCacheStats } from './memory';

/**
 * Test cache performance
 * Run this in browser console to see cache statistics
 */
export async function testCachePerformance() {
  console.group('🚀 Cache Performance Test');
  
  // Get IndexedDB stats
  const idbStats = await getCacheStats();
  console.log('📦 IndexedDB Cache:', idbStats);
  
  // Get memory cache stats
  const memStats = getMemoryCacheStats();
  console.log('💾 Memory Cache:', memStats);
  
  // Calculate total cached items
  const totalIDB = idbStats.reduce((sum, stat) => sum + stat.count, 0);
  const totalMem = memStats.reduce((sum, stat) => sum + stat.size, 0);
  
  console.log('\n📊 Summary:');
  console.log(`- Total items in IndexedDB: ${totalIDB}`);
  console.log(`- Total items in Memory: ${totalMem}`);
  
  // Calculate memory usage
  const memUsage = memStats.map(stat => ({
    type: stat.type,
    usage: `${stat.size}/${stat.max} (${Math.round(stat.usage * 100)}%)`,
  }));
  console.table(memUsage);
  
  console.groupEnd();
  
  return { idbStats, memStats, totalIDB, totalMem };
}

/**
 * Measure query performance
 * Compare cached vs uncached query times
 */
export async function measureQueryPerformance<T>(
  queryName: string,
  queryFn: () => Promise<T>,
  options: { iterations?: number } = {}
) {
  const iterations = options.iterations || 5;
  const times: number[] = [];
  
  console.group(`⏱️ Performance Test: ${queryName}`);
  
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    await queryFn();
    const end = performance.now();
    const duration = end - start;
    times.push(duration);
    console.log(`Iteration ${i + 1}: ${duration.toFixed(2)}ms`);
  }
  
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const min = Math.min(...times);
  const max = Math.max(...times);
  
  console.log('\n📊 Results:');
  console.log(`- Average: ${avg.toFixed(2)}ms`);
  console.log(`- Min: ${min.toFixed(2)}ms`);
  console.log(`- Max: ${max.toFixed(2)}ms`);
  console.log(`- First call (uncached): ${times[0].toFixed(2)}ms`);
  console.log(`- Subsequent calls (cached): ${(times.slice(1).reduce((a, b) => a + b, 0) / (times.length - 1)).toFixed(2)}ms`);
  console.log(`- Speed improvement: ${(times[0] / avg).toFixed(1)}x faster`);
  
  console.groupEnd();
  
  return { avg, min, max, times };
}

/**
 * Compare before/after caching
 */
export function logCacheComparison(
  before: { time: number; requests: number },
  after: { time: number; requests: number }
) {
  console.group('📈 Cache Performance Comparison');
  
  console.log('Before Caching:');
  console.log(`- Load time: ${before.time}ms`);
  console.log(`- Requests: ${before.requests}`);
  
  console.log('\nAfter Caching:');
  console.log(`- Load time: ${after.time}ms`);
  console.log(`- Requests: ${after.requests}`);
  
  const timeImprovement = ((before.time - after.time) / before.time * 100).toFixed(1);
  const requestReduction = ((before.requests - after.requests) / before.requests * 100).toFixed(1);
  
  console.log('\n🎯 Improvements:');
  console.log(`- ${timeImprovement}% faster load time`);
  console.log(`- ${requestReduction}% fewer requests`);
  console.log(`- ${(before.time / after.time).toFixed(1)}x speed improvement`);
  
  console.groupEnd();
}

/**
 * Monitor cache hit rate
 */
export class CacheMonitor {
  private hits = 0;
  private misses = 0;
  private startTime = Date.now();
  
  recordHit() {
    this.hits++;
  }
  
  recordMiss() {
    this.misses++;
  }
  
  getStats() {
    const total = this.hits + this.misses;
    const hitRate = total > 0 ? (this.hits / total * 100).toFixed(1) : '0';
    const runtime = ((Date.now() - this.startTime) / 1000).toFixed(1);
    
    return {
      hits: this.hits,
      misses: this.misses,
      total,
      hitRate: `${hitRate}%`,
      runtime: `${runtime}s`,
    };
  }
  
  log() {
    console.group('📊 Cache Hit Rate');
    const stats = this.getStats();
    console.table(stats);
    console.groupEnd();
  }
  
  reset() {
    this.hits = 0;
    this.misses = 0;
    this.startTime = Date.now();
  }
}

/**
 * Global cache monitor instance
 */
export const cacheMonitor = new CacheMonitor();

/**
 * Test cache with sample data
 */
export async function runCacheTests() {
  console.log('🧪 Running cache tests...\n');
  
  // Test 1: Cache statistics
  await testCachePerformance();
  
  // Test 2: Cache monitor
  console.log('\n');
  cacheMonitor.log();
  
  console.log('\n✅ Cache tests complete!');
  console.log('💡 Tip: Run testCachePerformance() in console to see live stats');
}

// Make functions available in browser console
if (typeof window !== 'undefined') {
  (window as any).testCache = testCachePerformance;
  (window as any).measureQuery = measureQueryPerformance;
  (window as any).cacheMonitor = cacheMonitor;
  (window as any).runCacheTests = runCacheTests;
}
