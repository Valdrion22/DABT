/**
 * Enhanced Notification Card Component
 * For notification lists and feeds
 */

import { motion } from 'framer-motion';
import { Check, AlertCircle, Info, AlertTriangle, Clock, ChevronRight } from 'lucide-react';

export type NotificationVariant = 'success' | 'error' | 'warning' | 'info';

interface NotificationCardProps {
  variant?: NotificationVariant;
  title: string;
  message: string;
  time: string;
  read?: boolean;
  onClick?: () => void;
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
    dotColor: 'bg-emerald-500',
    accentColor: 'text-emerald-600',
    bgHover: 'hover:bg-emerald-50/50',
  },
  error: {
    icon: AlertCircle,
    gradient: 'from-red-500 to-rose-600',
    dotColor: 'bg-red-500',
    accentColor: 'text-red-600',
    bgHover: 'hover:bg-red-50/50',
  },
  warning: {
    icon: AlertTriangle,
    gradient: 'from-amber-500 to-orange-600',
    dotColor: 'bg-amber-500',
    accentColor: 'text-amber-600',
    bgHover: 'hover:bg-amber-50/50',
  },
  info: {
    icon: Info,
    gradient: 'from-blue-500 to-indigo-600',
    dotColor: 'bg-blue-500',
    accentColor: 'text-blue-600',
    bgHover: 'hover:bg-blue-50/50',
  },
};

export function NotificationCard({
  variant = 'info',
  title,
  message,
  time,
  read = false,
  onClick,
  action,
  locale = 'en',
}: NotificationCardProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;
  const isRTL = locale === 'ar';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={`group relative border-b border-zinc-100 transition-all ${
        onClick ? 'cursor-pointer' : ''
      } ${config.bgHover} ${!read ? 'bg-gradient-to-r from-white to-zinc-50/50' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="flex items-start gap-4 p-4">
        {/* Icon */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${config.gradient} shadow-lg transition-transform group-hover:scale-110`}
        >
          <Icon className="h-5 w-5 text-white" strokeWidth={2.5} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              {title}
              {!read && (
                <span className={`h-2 w-2 rounded-full ${config.dotColor} animate-pulse`} />
              )}
            </h4>
            <div className="flex items-center gap-1 text-xs text-zinc-400 shrink-0">
              <Clock className="h-3 w-3" />
              {time}
            </div>
          </div>
          <p className="text-sm text-zinc-600 leading-relaxed mb-2">{message}</p>

          {/* Action button */}
          {action && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                action.onClick();
              }}
              className={`inline-flex items-center gap-1 text-xs font-semibold ${config.accentColor} hover:underline transition-all`}
            >
              {action.label}
              <ChevronRight className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Hover indicator */}
      {onClick && (
        <motion.div
          className={`absolute inset-y-0 ${isRTL ? 'right-0' : 'left-0'} w-1 bg-gradient-to-b ${
            config.gradient
          } opacity-0 group-hover:opacity-100 transition-opacity`}
          layoutId={`notification-indicator-${title}`}
        />
      )}
    </motion.div>
  );
}
