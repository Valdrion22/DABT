/**
 * Performance metrics HUD (dev mode)
 */

import { motion, AnimatePresence } from 'framer-motion';
import type { ExtendedMetrics } from '../hooks/useScanMetrics';

interface MetricsHudProps {
  isVisible: boolean;
  metrics: ExtendedMetrics;
}

export function MetricsHud({ isVisible, metrics }: MetricsHudProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="absolute bottom-4 start-4 end-4 rounded-[14px] px-4 py-3"
          style={{
            backgroundColor: 'var(--glass-bg)',
            backdropFilter: 'var(--glass-blur)',
            border: '1px solid var(--glass-border)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.22 }}
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-white">
            <div className="flex justify-between">
              <span className="opacity-60">FPS</span>
              <span className="font-semibold">{metrics.fps}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-60">Decode</span>
              <span className="font-semibold">{metrics.decodeMs}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-60">Detected</span>
              <span className="font-semibold">{metrics.codesDetected}</span>
            </div>
            <div className="flex justify-between">
              <span className="opacity-60">Cache</span>
              <span className="font-semibold">{metrics.cacheHits}%</span>
            </div>
            {metrics.memoryUsage !== undefined && (
              <div className="col-span-2 flex justify-between">
                <span className="opacity-60">Memory</span>
                <span className="font-semibold">{metrics.memoryUsage}MB</span>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
