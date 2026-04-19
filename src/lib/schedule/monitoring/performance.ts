/**
 * Schedule System - Performance Monitoring
 * Zero-overhead performance tracking in production
 */

import { logger } from '@/lib/utils/logger';

interface PerformanceMetric {
  operation: string;
  duration: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 1000;
  private enabled = process.env.NODE_ENV === 'development';

  /**
   * Track operation performance
   */
  async track<T>(
    operation: string,
    fn: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    if (!this.enabled) {
      return fn();
    }

    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      
      this.recordMetric({
        operation,
        duration,
        timestamp: Date.now(),
        metadata,
      });
      
      // Log slow operations (threshold: 50ms for lightning-fast operations)
      if (duration > 50) {
        logger.warn(`Slow operation: ${operation} took ${duration.toFixed(2)}ms`, metadata);
      }
      
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.recordMetric({
        operation: `${operation} (error)`,
        duration,
        timestamp: Date.now(),
        metadata: { ...metadata, error: String(error) },
      });
      throw error;
    }
  }

  private recordMetric(metric: PerformanceMetric): void {
    this.metrics.push(metric);
    
    // Keep only recent metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }
  }

  /**
   * Get performance statistics
   */
  getStats(operation?: string) {
    const filtered = operation
      ? this.metrics.filter(m => m.operation === operation)
      : this.metrics;
    
    if (filtered.length === 0) {
      return null;
    }
    
    const durations = filtered.map(m => m.duration);
    const sum = durations.reduce((a, b) => a + b, 0);
    const avg = sum / durations.length;
    const sorted = [...durations].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.5)];
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    const p99 = sorted[Math.floor(sorted.length * 0.99)];
    
    return {
      count: filtered.length,
      avg: avg.toFixed(2),
      p50: p50.toFixed(2),
      p95: p95.toFixed(2),
      p99: p99.toFixed(2),
      min: Math.min(...durations).toFixed(2),
      max: Math.max(...durations).toFixed(2),
    };
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
  }

  /**
   * Get all operation names
   */
  getOperations(): string[] {
    return [...new Set(this.metrics.map(m => m.operation))];
  }
}

export const perfMonitor = new PerformanceMonitor();

/**
 * Decorator for tracking async function performance
 */
export function tracked(operation: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      return perfMonitor.track(
        operation,
        () => originalMethod.apply(this, args)
      );
    };
    
    return descriptor;
  };
}
