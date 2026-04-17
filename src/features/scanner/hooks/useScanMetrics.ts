/**
 * Performance metrics tracking for dev mode
 */

import { useEffect, useState } from 'react';
import type { ScanMetrics } from './useScanner';

export interface ExtendedMetrics extends ScanMetrics {
  memoryUsage?: number;
  timestamp: number;
}

export function useScanMetrics(baseMetrics: ScanMetrics, enabled: boolean) {
  const [metrics, setMetrics] = useState<ExtendedMetrics>({
    ...baseMetrics,
    timestamp: Date.now(),
  });

  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(() => {
      const memoryUsage =
        (performance as any).memory?.usedJSHeapSize
          ? Math.round((performance as any).memory.usedJSHeapSize / 1048576)
          : undefined;

      setMetrics({
        ...baseMetrics,
        memoryUsage,
        timestamp: Date.now(),
      });
    }, 500);

    return () => clearInterval(interval);
  }, [baseMetrics, enabled]);

  return metrics;
}
