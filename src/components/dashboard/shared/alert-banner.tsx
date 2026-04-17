/**
 * Alert Banner - Shared Component
 * 
 * Displays critical alerts with action buttons
 * Used in principal dashboard for real-time notifications
 * 
 * Features:
 * - Severity levels (critical, high, medium, low)
 * - Action buttons
 * - Dismiss functionality
 * - Auto-dismiss timer (optional)
 * - Animations
 */

'use client';

import { memo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle,
  X,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AlertBannerProps {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info' | 'success';
  title: string;
  description: string;
  timestamp?: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: (id: string) => void;
  autoDismiss?: number; // milliseconds
  className?: string;
}

const severityConfig = {
  critical: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    iconBg: 'bg-red-100',
  },
  high: {
    icon: AlertCircle,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    iconBg: 'bg-orange-100',
  },
  medium: {
    icon: AlertCircle,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    iconBg: 'bg-yellow-100',
  },
  low: {
    icon: Info,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconBg: 'bg-blue-100',
  },
  info: {
    icon: Info,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconBg: 'bg-blue-100',
  },
  success: {
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    iconBg: 'bg-green-100',
  },
};

export const AlertBanner = memo(function AlertBanner({
  id,
  severity,
  title,
  description,
  timestamp,
  actionLabel,
  onAction,
  onDismiss,
  autoDismiss,
  className,
}: AlertBannerProps) {
  const [isVisible, setIsVisible] = useState(true);
  const config = severityConfig[severity];
  const Icon = config.icon;

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      onDismiss?.(id);
    }, 300);
  };

  useEffect(() => {
    if (autoDismiss && autoDismiss > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoDismiss);
      return () => clearTimeout(timer);
    }
  }, [autoDismiss, handleDismiss]);

  const handleAction = () => {
    onAction?.();
    handleDismiss();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.95 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={cn(
            'relative overflow-hidden rounded-xl border',
            config.bgColor,
            config.borderColor,
            'shadow-sm',
            className
          )}
        >
          {/* Severity indicator bar */}
          <div 
            className={cn('absolute left-0 top-0 bottom-0 w-1', config.color.replace('text-', 'bg-'))}
          />

          <div className="p-4 pl-5">
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={cn('p-2 rounded-lg flex-shrink-0', config.iconBg)}>
                <Icon className={cn('w-5 h-5', config.color)} strokeWidth={2} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className={cn('font-semibold text-sm', config.color)}>
                    {title}
                  </h4>
                  {timestamp && (
                    <span className="text-xs text-slate-500 flex-shrink-0">
                      {timestamp}
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-slate-700 mb-3">
                  {description}
                </p>

                {/* Actions */}
                {(actionLabel || onDismiss) && (
                  <div className="flex items-center gap-2">
                    {actionLabel && onAction && (
                      <button
                        onClick={handleAction}
                        className={cn(
                          'inline-flex items-center gap-1 px-3 py-1.5 rounded-lg',
                          'text-sm font-medium transition-colors',
                          config.color,
                          'hover:bg-white/50'
                        )}
                      >
                        {actionLabel}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Dismiss button */}
              {onDismiss && (
                <button
                  onClick={handleDismiss}
                  className="p-1 rounded-lg hover:bg-white/50 transition-colors flex-shrink-0"
                  aria-label="Dismiss alert"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
