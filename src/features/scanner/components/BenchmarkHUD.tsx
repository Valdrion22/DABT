/**
 * Benchmark HUD
 * Real-time telemetry overlay for admin/debug
 */

'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getBenchmarkStats } from '@/lib/scanner';

interface BenchmarkStats {
  fps: number;
  decodeMs: number;
  hitRate: number;
  workerPoolSize: number;
  activeWorkers: number;
  queuedTasks: number;
  deviceTier: string;
  nativeDetectorAvailable: boolean;
  cacheHitRate: number;
  totalScans: number;
  successfulScans: number;
  framePriority: number;
  skippedFrames: number;
}

interface BenchmarkHUDProps {
  visible: boolean;
  onClose?: () => void;
}

export function BenchmarkHUD({ visible, onClose }: BenchmarkHUDProps) {
  const [expanded, setExpanded] = useState(false);
  const [stats, setStats] = useState<BenchmarkStats | null>(null);

  useEffect(() => {
    if (!visible) return;

    const interval = setInterval(() => {
      setStats(getBenchmarkStats());
    }, 100);

    return () => clearInterval(interval);
  }, [visible]);

  if (!stats) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 z-[9999] pointer-events-auto"
        >
          <div className="bg-black/90 backdrop-blur-sm text-white rounded-lg shadow-2xl border border-white/10 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-white/5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-mono font-semibold">TURBO SCANNER</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
                >
                  {expanded ? 'Collapse' : 'Expand'}
                </button>
                {onClose && (
                  <button
                    onClick={onClose}
                    className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Compact View */}
            {!expanded && (
              <div className="px-3 py-2 space-y-1">
                <StatRow label="FPS" value={stats.fps.toFixed(1)} color={getFPSColor(stats.fps)} />
                <StatRow
                  label="Decode"
                  value={`${stats.decodeMs.toFixed(1)}ms`}
                  color={getDecodeColor(stats.decodeMs)}
                />
                <StatRow
                  label="Hit Rate"
                  value={`${(stats.hitRate * 100).toFixed(0)}%`}
                  color={getHitRateColor(stats.hitRate)}
                />
              </div>
            )}

            {/* Expanded View */}
            {expanded && (
              <div className="px-3 py-2 space-y-2 max-h-[70vh] overflow-y-auto">
                {/* Performance */}
                <Section title="Performance">
                  <StatRow label="FPS" value={stats.fps.toFixed(1)} color={getFPSColor(stats.fps)} />
                  <StatRow
                    label="Decode Time"
                    value={`${stats.decodeMs.toFixed(1)}ms`}
                    color={getDecodeColor(stats.decodeMs)}
                  />
                  <StatRow
                    label="Hit Rate"
                    value={`${(stats.hitRate * 100).toFixed(0)}%`}
                    color={getHitRateColor(stats.hitRate)}
                  />
                  <StatRow
                    label="Cache Hit"
                    value={`${(stats.cacheHitRate * 100).toFixed(0)}%`}
                    color={getHitRateColor(stats.cacheHitRate)}
                  />
                </Section>

                {/* Worker Pool */}
                <Section title="Worker Pool">
                  <StatRow label="Pool Size" value={stats.workerPoolSize.toString()} />
                  <StatRow label="Active" value={stats.activeWorkers.toString()} />
                  <StatRow label="Queued" value={stats.queuedTasks.toString()} />
                </Section>

                {/* Frame Scheduler */}
                <Section title="Frame Scheduler">
                  <StatRow
                    label="Priority"
                    value={`${(stats.framePriority * 100).toFixed(0)}%`}
                    color={getPriorityColor(stats.framePriority)}
                  />
                  <StatRow label="Skipped" value={stats.skippedFrames.toString()} />
                </Section>

                {/* Device */}
                <Section title="Device">
                  <StatRow label="Tier" value={stats.deviceTier.toUpperCase()} />
                  <StatRow
                    label="Native Detector"
                    value={stats.nativeDetectorAvailable ? 'YES' : 'NO'}
                    color={stats.nativeDetectorAvailable ? 'text-green-400' : 'text-red-400'}
                  />
                </Section>

                {/* Stats */}
                <Section title="Stats">
                  <StatRow label="Total Scans" value={stats.totalScans.toString()} />
                  <StatRow label="Successful" value={stats.successfulScans.toString()} />
                  <StatRow
                    label="Success Rate"
                    value={`${stats.totalScans > 0 ? ((stats.successfulScans / stats.totalScans) * 100).toFixed(0) : 0}%`}
                  />
                </Section>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-[10px] font-mono font-semibold text-white/50 uppercase tracking-wider">
        {title}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center justify-between text-xs font-mono">
      <span className="text-white/70">{label}</span>
      <span className={color ?? 'text-white font-semibold'}>{value}</span>
    </div>
  );
}

function getFPSColor(fps: number): string {
  if (fps >= 50) return 'text-green-400';
  if (fps >= 30) return 'text-yellow-400';
  return 'text-red-400';
}

function getDecodeColor(ms: number): string {
  if (ms <= 10) return 'text-green-400';
  if (ms <= 20) return 'text-yellow-400';
  return 'text-red-400';
}

function getHitRateColor(rate: number): string {
  if (rate >= 0.7) return 'text-green-400';
  if (rate >= 0.4) return 'text-yellow-400';
  return 'text-red-400';
}

function getPriorityColor(priority: number): string {
  if (priority >= 0.7) return 'text-green-400';
  if (priority >= 0.4) return 'text-yellow-400';
  return 'text-red-400';
}
