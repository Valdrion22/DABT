/**
 * Performance Tracking Hook
 * Automatically tracks component render performance
 */

import { useEffect, useRef } from 'react';
import { performanceMonitor } from '@/lib/utils/performance-monitor';

export function usePerformanceTracking(componentName: string) {
  const renderStartTime = useRef(0);
  const renderCount = useRef(0);

  // Track render start
  renderStartTime.current = performance.now();

  useEffect(() => {
    // Track render end
    const renderTime = performance.now() - renderStartTime.current;
    renderCount.current++;

    // Log slow renders
    if (renderTime > 16) { // 60fps = 16ms per frame
      console.warn(
        `⚠️ Slow render: ${componentName} took ${renderTime.toFixed(1)}ms`
      );
    }

    // Record specific component metrics
    if (componentName === 'StudentList') {
      performanceMonitor.recordListRender(renderTime);
    }
  });

  return {
    renderCount: renderCount.current,
    lastRenderTime: performance.now() - renderStartTime.current,
  };
}

/**
 * Measure async operation performance
 */
export function useMeasureAsync() {
  return async <T,>(
    name: string,
    fn: () => Promise<T>
  ): Promise<T> => {
    const start = performance.now();
    
    try {
      const result = await fn();
      const duration = performance.now() - start;

      // Record QR decode metrics
      if (name.includes('qr') || name.includes('decode')) {
        performanceMonitor.recordQRDecode(duration);
      }

      return result;
    } catch (error) {
      const duration = performance.now() - start;
      console.error(`${name} failed after ${duration.toFixed(1)}ms:`, error);
      throw error;
    }
  };
}
