/**
 * Activity Feed - Shared Component
 * 
 * Real-time activity stream for displaying recent events
 * Used in principal dashboard for live movement tracking
 * 
 * Features:
 * - Real-time updates
 * - Color-coded by status
 * - Click to view details
 * - Pause/resume feed
 * - Auto-scroll to latest
 * - Empty state
 */

'use client';

import { memo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight,
  Clock,
  Pause,
  Play,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActivityItem {
  id: string;
  studentName: string;
  action: string;
  destination?: string;
  timestamp: string;
  status: 'normal' | 'warning' | 'critical';
  duration?: string;
}

export interface ActivityFeedProps {
  items: ActivityItem[];
  onItemClick?: (item: ActivityItem) => void;
  onExport?: () => void;
  maxItems?: number;
  autoScroll?: boolean;
  className?: string;
}

const statusConfig = {
  normal: {
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
  },
  warning: {
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
  },
  critical: {
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
  },
};

export const ActivityFeed = memo(function ActivityFeed({
  items,
  onItemClick,
  onExport,
  maxItems = 20,
  autoScroll = true,
  className,
}: ActivityFeedProps) {
  const [isPaused, setIsPaused] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const displayItems = items.slice(0, maxItems);

  // Auto-scroll to latest item
  useEffect(() => {
    if (autoScroll && !isPaused && feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [items, autoScroll, isPaused]);

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-slate-900">
            Live Activity
          </h3>
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Live</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={togglePause}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label={isPaused ? 'Resume feed' : 'Pause feed'}
          >
            {isPaused ? (
              <Play className="w-4 h-4 text-slate-600" />
            ) : (
              <Pause className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {onExport && (
            <button
              onClick={onExport}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Export activity"
            >
              <Download className="w-4 h-4 text-slate-600" />
            </button>
          )}
        </div>
      </div>

      {/* Feed */}
      <div 
        ref={feedRef}
        className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent"
      >
        <AnimatePresence initial={false}>
          {displayItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-center py-12"
            >
              <Clock className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-500 font-medium">No recent activity</p>
              <p className="text-sm text-slate-400 mt-1">
                Activity will appear here in real-time
              </p>
            </motion.div>
          ) : (
            displayItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={() => onItemClick?.(item)}
                className={cn(
                  'p-3 rounded-lg border cursor-pointer',
                  'hover:shadow-sm transition-all duration-200',
                  'bg-white',
                  statusConfig[item.status].borderColor
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Status indicator */}
                  <div className={cn(
                    'w-2 h-2 rounded-full mt-2 flex-shrink-0',
                    statusConfig[item.status].color.replace('text-', 'bg-')
                  )} />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-medium text-slate-900 text-sm">
                        {item.studentName}
                      </p>
                      <span className="text-xs text-slate-500 flex-shrink-0">
                        {item.timestamp}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span>{item.action}</span>
                      {item.destination && (
                        <>
                          <ArrowRight className="w-3 h-3" />
                          <span className="font-medium">{item.destination}</span>
                        </>
                      )}
                    </div>

                    {item.duration && (
                      <div className={cn(
                        'text-xs mt-1 font-medium',
                        statusConfig[item.status].color
                      )}>
                        {item.duration}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      {displayItems.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500 text-center">
            Showing {displayItems.length} of {items.length} activities
          </p>
        </div>
      )}
    </div>
  );
});
