/**
 * Enhanced Toast Notification System
 * Modern, accessible, and beautiful alert UI
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  isVisible: boolean;
  variant?: ToastVariant;
  title?: string;
  message: string;
  duration?: number;
  onClose?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
  locale?: 'en' | 'ar';
}

const variantConfig = {
  success: {
    icon: Check,
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-green-600',
    textColor: 'text-emerald-900',
    accentColor: 'text-emerald-600',
    shadow: 'shadow-emerald-500/20',
  },
  error: {
    icon: AlertCircle,
    gradient: 'from-red-500 to-rose-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconBg: 'bg-gradient-to-br from-red-500 to-rose-600',
    textColor: 'text-red-900',
    accentColor: 'text-red-600',
    shadow: 'shadow-red-500/20',
  },
  warning: {
    icon: AlertTriangle,
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600',
    textColor: 'text-amber-900',
    accentColor: 'text-amber-600',
    shadow: 'shadow-amber-500/20',
  },
  info: {
    icon: Info,
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    textColor: 'text-blue-900',
    accentColor: 'text-blue-600',
    shadow: 'shadow-blue-500/20',
  },
};

export function Toast({
  isVisible,
  variant = 'info',
  title,
  message,
  duration = 5000,
  onClose,
  action,
  locale = 'en',
}: ToastProps) {
  const [progress, setProgress] = useState(100);
  const config = variantConfig[variant];
  const Icon = config.icon;
  const isRTL = locale === 'ar';

  useEffect(() => {
    if (!isVisible || !duration) return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        onClose?.();
      }
    }, 16);

    return () => clearInterval(interval);
  }, [isVisible, duration, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-x-4 bottom-6 z-[9999] mx-auto max-w-md"
          initial={{ y: 100, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.95 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
          }}
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          <div
            className={`relative overflow-hidden rounded-2xl border-2 ${config.border} ${config.bg} backdrop-blur-xl shadow-2xl ${config.shadow}`}
          >
            {/* Progress bar */}
            {duration && (
              <motion.div
                className={`absolute top-0 left-0 h-1 bg-gradient-to-r ${config.gradient}`}
                initial={{ width: '100%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1, ease: 'linear' }}
              />
            )}

            <div className="flex items-start gap-4 p-4">
              {/* Icon */}
              <motion.div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.iconBg} shadow-lg ${config.shadow}`}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 500,
                  damping: 25,
                  delay: 0.1,
                }}
              >
                <Icon className="h-5 w-5 text-white" strokeWidth={2.5} />
              </motion.div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-0.5">
                {title && (
                  <h4 className={`text-sm font-bold ${config.textColor} mb-1`}>
                    {title}
                  </h4>
                )}
                <p className={`text-sm leading-relaxed ${config.textColor} opacity-90`}>
                  {message}
                </p>

                {/* Action button */}
                {action && (
                  <button
                    onClick={action.onClick}
                    className={`mt-3 text-sm font-semibold ${config.accentColor} hover:underline transition-all`}
                  >
                    {action.label}
                  </button>
                )}
              </div>

              {/* Close button */}
              {onClose && (
                <button
                  onClick={onClose}
                  className={`shrink-0 rounded-lg p-1.5 transition-colors hover:bg-white/50 ${config.textColor}`}
                  aria-label="Close notification"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
