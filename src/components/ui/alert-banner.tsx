/**
 * Enhanced Alert Banner Component
 * For persistent, prominent notifications
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertCircle, Info, AlertTriangle, X, ChevronRight } from 'lucide-react';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

interface AlertBannerProps {
  isVisible: boolean;
  variant?: AlertVariant;
  title: string;
  message?: string;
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
    gradient: 'from-emerald-500 via-green-500 to-teal-600',
    bg: 'bg-gradient-to-br from-emerald-50 to-green-50',
    border: 'border-emerald-300',
    iconBg: 'bg-emerald-500',
    textColor: 'text-emerald-900',
    accentColor: 'text-emerald-700',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700',
    shadow: 'shadow-emerald-500/30',
  },
  error: {
    icon: AlertCircle,
    gradient: 'from-red-500 via-rose-500 to-pink-600',
    bg: 'bg-gradient-to-br from-red-50 to-rose-50',
    border: 'border-red-300',
    iconBg: 'bg-red-500',
    textColor: 'text-red-900',
    accentColor: 'text-red-700',
    buttonBg: 'bg-red-600 hover:bg-red-700',
    shadow: 'shadow-red-500/30',
  },
  warning: {
    icon: AlertTriangle,
    gradient: 'from-amber-500 via-orange-500 to-yellow-600',
    bg: 'bg-gradient-to-br from-amber-50 to-orange-50',
    border: 'border-amber-300',
    iconBg: 'bg-amber-500',
    textColor: 'text-amber-900',
    accentColor: 'text-amber-700',
    buttonBg: 'bg-amber-600 hover:bg-amber-700',
    shadow: 'shadow-amber-500/30',
  },
  info: {
    icon: Info,
    gradient: 'from-blue-500 via-indigo-500 to-purple-600',
    bg: 'bg-gradient-to-br from-blue-50 to-indigo-50',
    border: 'border-blue-300',
    iconBg: 'bg-blue-500',
    textColor: 'text-blue-900',
    accentColor: 'text-blue-700',
    buttonBg: 'bg-blue-600 hover:bg-blue-700',
    shadow: 'shadow-blue-500/30',
  },
};

export function AlertBanner({
  isVisible,
  variant = 'info',
  title,
  message,
  onClose,
  action,
  locale = 'en',
}: AlertBannerProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;
  const isRTL = locale === 'ar';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="overflow-hidden"
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          <div className={`relative ${config.bg} border-b-2 ${config.border}`}>
            {/* Animated gradient overlay */}
            <div className="absolute inset-0 opacity-10">
              <motion.div
                className={`h-full w-full bg-gradient-to-r ${config.gradient}`}
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{ backgroundSize: '200% 200%' }}
              />
            </div>

            <div className="relative flex items-center gap-4 px-6 py-4">
              {/* Icon with pulse animation */}
              <motion.div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${config.iconBg} shadow-lg ${config.shadow}`}
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Icon className="h-6 w-6 text-white" strokeWidth={2.5} />
              </motion.div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className={`text-base font-bold ${config.textColor} mb-0.5`}>
                  {title}
                </h3>
                {message && (
                  <p className={`text-sm ${config.accentColor} leading-relaxed`}>
                    {message}
                  </p>
                )}
              </div>

              {/* Action button */}
              {action && (
                <button
                  onClick={action.onClick}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg ${config.buttonBg} text-white text-sm font-semibold shadow-lg transition-all hover:shadow-xl hover:scale-105 active:scale-95`}
                >
                  {action.label}
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}

              {/* Close button */}
              {onClose && (
                <button
                  onClick={onClose}
                  className={`shrink-0 rounded-lg p-2 transition-colors hover:bg-white/50 ${config.textColor}`}
                  aria-label="Close alert"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
