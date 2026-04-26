'use client';

import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import type { TimerState } from '@/lib/types/behavior';
import { formatTimerDisplay, calculateRemainingTime } from '@/lib/types/behavior';

// ─── PROPS ───────────────────────────────────────────────────────────────────

interface TimerTrackerProps {
  timer: TimerState;
  onViewDetails?: () => void;
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function TimerTracker({ timer, onViewDetails }: TimerTrackerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(calculateRemainingTime(timer));
  const [isExpanded, setIsExpanded] = useState(false);

  // ── Update Timer ───────────────────────────────────────────────────────────

  useEffect(() => {
    if (timer.status !== 'running') return;

    const interval = setInterval(() => {
      const remaining = calculateRemainingTime(timer);
      setRemainingSeconds(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // ── Render Based on Status ─────────────────────────────────────────────────

  if (timer.status === 'arrived') {
    return (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
        <div className="rounded-[18px] bg-gradient-to-r from-emerald-500 to-green-500 p-4 shadow-2xl shadow-emerald-500/30 border border-emerald-400">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
              <CheckCircle2 className="h-6 w-6 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-sm" dir="rtl" lang="ar">
                {timer.student_name_ar} وصل إلى الإدارة
              </p>
              <p className="text-emerald-100 text-xs">
                Transit time: {formatTimerDisplay(timer.transit_time_seconds || 0)}
              </p>
            </div>
            {onViewDetails && (
              <button
                type="button"
                onClick={onViewDetails}
                className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-all"
              >
                View
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (timer.status === 'expired') {
    return (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
        <div className="rounded-[18px] bg-gradient-to-r from-red-500 to-orange-500 p-4 shadow-2xl shadow-red-500/30 border border-red-400 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
              <AlertTriangle className="h-6 w-6 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-sm" dir="rtl" lang="ar">
                {timer.student_name_ar} لم يصل
              </p>
              <p className="text-red-100 text-xs">
                {formatTimerDisplay(timer.duration_seconds)} elapsed - Possible escape
              </p>
            </div>
            {onViewDetails && (
              <button
                type="button"
                onClick={onViewDetails}
                className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-all"
              >
                Alert Sent
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Running Timer ──────────────────────────────────────────────────────────

  const progress = ((timer.duration_seconds - remainingSeconds) / timer.duration_seconds) * 100;
  const isWarning = remainingSeconds <= 60; // Last minute warning

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
      <div
        className={`
          rounded-[18px] p-4 shadow-2xl border transition-all
          ${isWarning
            ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-400 shadow-amber-500/30'
            : 'bg-gradient-to-r from-purple-500 to-purple-600 border-purple-400 shadow-purple-500/30'
          }
        `}
      >
        {/* Collapsed View */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
            <Clock className="h-6 w-6 text-white" strokeWidth={2.5} />
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-sm" dir="rtl" lang="ar">
              {timer.student_name_ar} - في الطريق
            </p>
            <p className="text-white/90 text-xs font-mono tabular-nums">
              {formatTimerDisplay(remainingSeconds)} remaining
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 text-white transition-all"
          >
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronUp className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
            <div className="flex justify-between text-xs text-white/90">
              <span>Started:</span>
              <span className="font-mono">
                {new Date(String(timer.started_at)).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex justify-between text-xs text-white/90">
              <span>Expected arrival:</span>
              <span className="font-mono">
                {new Date(timer.started_at + timer.duration_seconds * 1000).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex justify-between text-xs text-white/90">
              <span>Duration:</span>
              <span className="font-mono">{formatTimerDisplay(timer.duration_seconds)}</span>
            </div>
            {onViewDetails && (
              <button
                type="button"
                onClick={onViewDetails}
                className="w-full mt-3 h-9 rounded-lg bg-white/20 hover:bg-white/30 text-white text-sm font-semibold transition-all"
              >
                View Full Details
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TIMER LIST (Multiple Active Timers) ────────────────────────────────────

interface TimerListProps {
  timers: TimerState[];
  onViewDetails?: (incidentId: string) => void;
}

export function TimerList({ timers, onViewDetails }: TimerListProps) {
  if (timers.length === 0) return null;

  // Show only the most urgent timer in the floating bar
  const mostUrgent = timers.reduce((prev, current) => {
    const prevRemaining = calculateRemainingTime(prev);
    const currentRemaining = calculateRemainingTime(current);
    return currentRemaining < prevRemaining ? current : prev;
  });

  return (
    <TimerTracker
      timer={mostUrgent}
      onViewDetails={() => onViewDetails?.(mostUrgent.incident_id)}
    />
  );
}
