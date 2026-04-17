/**
 * Scanner Viewport Overlays
 * Scan count, metrics, and status displays
 */

'use client';

import { Activity, Zap } from 'lucide-react';
import type { Metrics } from '@/lib/scanner';

interface ScanCountOverlayProps {
  scannedCount: number;
  totalCount: number;
  percentage: number;
  accentColor: string;
}

export function ScanCountOverlay({ scannedCount, totalCount, percentage, accentColor }: ScanCountOverlayProps) {
  if (scannedCount === 0) return null;

  return (
    <div className="absolute top-6 left-6 right-6 z-10 animate-in fade-in slide-in-from-top-4 duration-300">
      <div 
        className="flex items-center justify-center gap-3 px-6 py-4 rounded-2xl backdrop-blur-xl shadow-2xl border-2"
        style={{
          backgroundColor: `${accentColor}E6`,
          borderColor: `${accentColor}`,
        }}
      >
        <div className="h-3 w-3 rounded-full bg-white animate-pulse shadow-lg" />
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-black text-white">
            {scannedCount} / {totalCount}
          </span>
          <span className="text-sm font-bold text-white/90">
            scanned
          </span>
        </div>
        <div className="h-6 w-px bg-white/30" />
        <span className="text-sm font-bold text-white/90">
          {percentage}%
        </span>
      </div>
    </div>
  );
}

interface MetricsToggleProps {
  showMetrics: boolean;
  onToggle: () => void;
}

export function MetricsToggle({ showMetrics, onToggle }: MetricsToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="absolute top-6 right-6 z-10 p-4 rounded-2xl bg-zinc-900/90 backdrop-blur-xl shadow-2xl hover:bg-zinc-800/90 transition-all duration-200 hover:scale-105 active:scale-95 border border-zinc-700"
      title="Toggle Performance Metrics"
    >
      {showMetrics ? (
        <Activity className="h-6 w-6 text-[#58CC02]" strokeWidth={2.5} />
      ) : (
        <Zap className="h-6 w-6 text-zinc-400" strokeWidth={2.5} />
      )}
    </button>
  );
}

interface MetricsDisplayProps {
  metrics: Metrics;
}

export function MetricsDisplay({ metrics }: MetricsDisplayProps) {
  return (
    <div className="absolute bottom-6 left-6 right-6 z-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-zinc-900/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border-2 border-zinc-700">
        <div className="grid grid-cols-2 gap-4">
          <MetricCard
            label="FPS"
            value={metrics.fps.toFixed(0)}
            color="text-[#58CC02]"
            bgColor="bg-[#58CC02]/10"
          />
          <MetricCard
            label="Processing"
            value={`${metrics.processingMs.toFixed(0)}ms`}
            color="text-[#3B82F6]"
            bgColor="bg-[#3B82F6]/10"
          />
          <MetricCard
            label="QR Codes"
            value={metrics.qrCount.toString()}
            color="text-[#A855F7]"
            bgColor="bg-[#A855F7]/10"
          />
          <MetricCard
            label="Cache Hit"
            value={`${(metrics.cacheHitRate * 100).toFixed(0)}%`}
            color="text-[#FF9600]"
            bgColor="bg-[#FF9600]/10"
          />
        </div>
        
        <div className="mt-4 pt-4 border-t border-zinc-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Production Performance
            </span>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-[#58CC02] animate-pulse" />
              <span className="text-xs font-bold text-[#58CC02]">
                ACTIVE
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  color: string;
  bgColor: string;
}

function MetricCard({ label, value, color, bgColor }: MetricCardProps) {
  return (
    <div className={`${bgColor} rounded-2xl p-4 transition-all duration-200 hover:scale-105`}>
      <div className="text-xs font-medium text-zinc-400 mb-1">
        {label}
      </div>
      <div className={`text-3xl font-black ${color}`}>
        {value}
      </div>
    </div>
  );
}

interface SavingOverlayProps {
  mode: string;
}

export function SavingOverlay({ mode }: SavingOverlayProps) {
  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-20 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-800 rounded-3xl p-8 shadow-2xl max-w-sm mx-4 border-4 border-[#58CC02]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-[#58CC02]/20 border-t-[#58CC02] animate-spin" />
            <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-b-[#58CC02] animate-spin animation-delay-150" />
          </div>
          <div className="text-center space-y-2">
            <p className="text-xl font-black text-zinc-900 dark:text-white">
              Saving {mode}...
            </p>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Please wait a moment
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
