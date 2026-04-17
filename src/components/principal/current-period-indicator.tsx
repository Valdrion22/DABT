'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, ArrowRight, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PeriodDetectionService, type CurrentPeriod } from '@/lib/services/period-detection-service';

interface CurrentPeriodIndicatorProps {
  templateId?: number;
  className?: string;
}

export function CurrentPeriodIndicator({
  templateId = 1, // Default to Normal Day
  className,
}: CurrentPeriodIndicatorProps) {
  const [currentPeriod, setCurrentPeriod] = useState<CurrentPeriod | null>(null);
  const [nextPeriod, setNextPeriod] = useState<CurrentPeriod | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Update periods when time changes
  useEffect(() => {
    const current = PeriodDetectionService.getCurrentPeriod(templateId);
    const next = PeriodDetectionService.getNextPeriod(templateId);

    setCurrentPeriod(current);
    setNextPeriod(next);
  }, [templateId, currentTime]);

  const getPeriodColor = (type: string) => {
    switch (type) {
      case 'class':
        return 'from-blue-500 to-blue-600';
      case 'break':
        return 'from-green-500 to-green-600';
      case 'main_break':
        return 'from-purple-500 to-purple-600';
      default:
        return 'from-slate-500 to-slate-600';
    }
  };

  const getPeriodIcon = (type: string) => {
    switch (type) {
      case 'class':
        return '📚';
      case 'break':
        return '☕';
      case 'main_break':
        return '🍽️';
      default:
        return '⏰';
    }
  };

  const formatTime = (time: string) => {
    return time;
  };

  const formatTimeRemaining = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // If no current period (before school or after school)
  if (!currentPeriod) {
    return (
      <div className={cn('bg-white rounded-2xl border border-slate-200 p-6', className)}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
            <Clock className="w-6 h-6 text-slate-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">School Hours</h3>
            <p className="text-sm text-slate-500">
              {nextPeriod ? 'Before school starts' : 'After school hours'}
            </p>
          </div>
        </div>

        {nextPeriod && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-sm text-slate-600 mb-1">Next Period</p>
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-900">{nextPeriod.periodName}</p>
              <p className="text-sm text-slate-600">
                Starts in {formatTimeRemaining(nextPeriod.timeRemaining)}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  const gradient = getPeriodColor(currentPeriod.type);
  const icon = getPeriodIcon(currentPeriod.type);

  return (
    <div className={cn('bg-white rounded-2xl border border-slate-200 overflow-hidden', className)}>
      {/* Header */}
      <div className={cn('bg-gradient-to-r p-6 text-white', gradient)}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-3xl"
            >
              {icon}
            </motion.div>
            <div>
              <p className="text-sm text-white/80">Current Period</p>
              <h3 className="text-2xl font-bold">{currentPeriod.periodName}</h3>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/80">Time Remaining</p>
            <motion.p
              key={currentPeriod.timeRemaining}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-2xl font-bold"
            >
              {formatTimeRemaining(currentPeriod.timeRemaining)}
            </motion.p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-2 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 bg-white rounded-full"
            initial={{ width: '0%' }}
            animate={{
              width: `${((currentPeriod.duration - currentPeriod.timeRemaining) / currentPeriod.duration) * 100}%`,
            }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* Time Range */}
        <div className="flex items-center justify-between mt-3 text-sm text-white/80">
          <span>{formatTime(currentPeriod.startTime)}</span>
          <span>{formatTime(currentPeriod.endTime)}</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        {/* Current Period Info */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-xs text-slate-500 mb-1">Type</p>
            <p className="font-semibold text-slate-900 capitalize">
              {currentPeriod.type.replace('_', ' ')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Duration</p>
            <p className="font-semibold text-slate-900">
              {currentPeriod.duration} min
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Exit Timeout</p>
            <p className="font-semibold text-slate-900">
              {PeriodDetectionService.calculateExitTimeout(currentPeriod.duration)} min
            </p>
          </div>
        </div>

        {/* Next Period */}
        {nextPeriod && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <ArrowRight className="w-4 h-4 text-slate-400" />
              <p className="text-sm font-medium text-slate-600">Up Next</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">{nextPeriod.periodName}</p>
                <p className="text-sm text-slate-500">
                  {formatTime(nextPeriod.startTime)} - {formatTime(nextPeriod.endTime)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-600">
                  In {formatTimeRemaining(nextPeriod.timeRemaining)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Warning for short time remaining */}
        {currentPeriod.timeRemaining <= 5 && currentPeriod.type === 'class' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200"
          >
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-900">Period Ending Soon</p>
              <p className="text-xs text-amber-700">
                Students should prepare to return to class
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
