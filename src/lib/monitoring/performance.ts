/**
 * Performance Monitoring - FAANG Standards
 * 
 * Tracks and reports performance metrics for:
 * - API response times
 * - Database query performance
 * - Client-side rendering
 * - User interactions
 */

interface PerformanceMetric {
  name: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count';
  timestamp: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private readonly MAX_METRICS = 1000;
  private readonly FLUSH_INTERVAL = 60000; // 1 minute

  constructor() {
    if (typeof window !== 'undefined') {
      this.startAutoFlush();
      this.observeWebVitals();
    }
  }

  /**
   * Track a performance metric
   */
  track(name: string, value: number, unit: 'ms' | 'bytes' | 'count' = 'ms', metadata?: Record<string, any>) {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
      metadata,
    };

    this.metrics.push(metric);

    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}: ${value}${unit}`, metadata);
    }

    // Flush if buffer is full
    if (this.metrics.length >= this.MAX_METRICS) {
      this.flush();
    }
  }

  /**
   * Track API call performance
   */
  trackAPI(endpoint: string, duration: number, status: number) {
    this.track('api_call', duration, 'ms', {
      endpoint,
      status,
      success: status >= 200 && status < 300,
    });
  }

  /**
   * Track database query performance
   */
  trackQuery(query: string, duration: number, rowCount?: number) {
    this.track('db_query', duration, 'ms', {
      query: query.substring(0, 100), // Truncate for privacy
      rowCount,
    });
  }

  /**
   * Track user interaction
   */
  trackInteraction(action: string, duration: number) {
    this.track('user_interaction', duration, 'ms', {
      action,
    });
  }

  /**
   * Observe Core Web Vitals
   */
  private observeWebVitals() {
    if (typeof window === 'undefined') return;

    // Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as any;
      this.track('web_vital_lcp', lastEntry.renderTime || lastEntry.loadTime, 'ms');
    });
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        this.track('web_vital_fid', entry.processingStart - entry.startTime, 'ms');
      });
    });
    fidObserver.observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift (CLS)
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      });
      this.track('web_vital_cls', clsValue * 1000, 'ms'); // Convert to ms for consistency
    });
    clsObserver.observe({ entryTypes: ['layout-shift'] });
  }

  /**
   * Flush metrics to analytics service
   */
  private async flush() {
    if (this.metrics.length === 0) return;

    const metricsToSend = [...this.metrics];
    this.metrics = [];

    // Send to analytics service
    if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true') {
      try {
        // In production, send to your analytics service
        // await fetch('/api/analytics', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ metrics: metricsToSend }),
        // });
        
        // For now, just log aggregated stats
        this.logAggregatedStats(metricsToSend);
      } catch (error) {
        console.error('Failed to send metrics:', error);
      }
    }
  }

  /**
   * Log aggregated statistics
   */
  private logAggregatedStats(metrics: PerformanceMetric[]) {
    const grouped = metrics.reduce((acc, metric) => {
      if (!acc[metric.name]) {
        acc[metric.name] = [];
      }
      acc[metric.name].push(metric.value);
      return acc;
    }, {} as Record<string, number[]>);

    Object.entries(grouped).forEach(([name, values]) => {
      const sorted = values.sort((a, b) => a - b);
      const p50 = sorted[Math.floor(sorted.length * 0.5)];
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      const p99 = sorted[Math.floor(sorted.length * 0.99)];
      const avg = values.reduce((a, b) => a + b, 0) / values.length;

      console.log(`[Performance Stats] ${name}:`, {
        count: values.length,
        avg: Math.round(avg),
        p50: Math.round(p50),
        p95: Math.round(p95),
        p99: Math.round(p99),
      });
    });
  }

  /**
   * Start automatic flushing
   */
  private startAutoFlush() {
    setInterval(() => {
      this.flush();
    }, this.FLUSH_INTERVAL);
  }

  /**
   * Get current metrics summary
   */
  getSummary() {
    const now = Date.now();
    const recentMetrics = this.metrics.filter(m => now - m.timestamp < 60000); // Last minute

    return {
      total: this.metrics.length,
      recent: recentMetrics.length,
      oldestTimestamp: this.metrics[0]?.timestamp,
      newestTimestamp: this.metrics[this.metrics.length - 1]?.timestamp,
    };
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * Utility function to measure async operations
 */
export async function measureAsync<T>(
  name: string,
  fn: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const start = performance.now();
  try {
    const result = await fn();
    const duration = performance.now() - start;
    performanceMonitor.track(name, duration, 'ms', metadata);
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    performanceMonitor.track(name, duration, 'ms', { ...metadata, error: true });
    throw error;
  }
}

/**
 * Utility function to measure sync operations
 */
export function measureSync<T>(
  name: string,
  fn: () => T,
  metadata?: Record<string, any>
): T {
  const start = performance.now();
  try {
    const result = fn();
    const duration = performance.now() - start;
    performanceMonitor.track(name, duration, 'ms', metadata);
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    performanceMonitor.track(name, duration, 'ms', { ...metadata, error: true });
    throw error;
  }
}
