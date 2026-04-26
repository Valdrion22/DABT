/**
 * Enhanced Notification Badge Component
 * Beautiful, animated badges for counts and alerts
 */

import { motion } from 'framer-motion';

export type BadgeVariant = 'alert' | 'success' | 'warning' | 'info' | 'neutral';
export type BadgeSize = 'sm' | 'md' | 'lg';

interface NotificationBadgeProps {
  count: number;
  variant?: BadgeVariant;
  size?: BadgeSize;
  max?: number;
  showZero?: boolean;
  pulse?: boolean;
  className?: string;
}

const variantStyles = {
  alert: {
    background: 'linear-gradient(135deg, #FF3B30 0%, #FF2D55 50%, #D32F2F 100%)',
    shadow: '0 4px 12px rgba(255, 59, 48, 0.5), 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
  },
  success: {
    background: 'linear-gradient(135deg, #34C759 0%, #30D158 50%, #28A745 100%)',
    shadow: '0 4px 12px rgba(52, 199, 89, 0.5), 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
  },
  warning: {
    background: 'linear-gradient(135deg, #FF9500 0%, #FF9F0A 50%, #FF8800 100%)',
    shadow: '0 4px 12px rgba(255, 149, 0, 0.5), 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
  },
  info: {
    background: 'linear-gradient(135deg, #007AFF 0%, #0A84FF 50%, #0066CC 100%)',
    shadow: '0 4px 12px rgba(0, 122, 255, 0.5), 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
  },
  neutral: {
    background: 'linear-gradient(135deg, #8E8E93 0%, #98989D 50%, #636366 100%)',
    shadow: '0 4px 12px rgba(142, 142, 147, 0.5), 0 2px 4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
  },
};

const sizeStyles = {
  sm: {
    minWidth: '18px',
    height: '18px',
    fontSize: '10px',
    padding: '0 5px',
    ring: 'ring-1',
  },
  md: {
    minWidth: '24px',
    height: '24px',
    fontSize: '11px',
    padding: '0 7px',
    ring: 'ring-2',
  },
  lg: {
    minWidth: '28px',
    height: '28px',
    fontSize: '12px',
    padding: '0 8px',
    ring: 'ring-2',
  },
};

export function NotificationBadge({
  count,
  variant = 'alert',
  size = 'md',
  max = 99,
  showZero = false,
  pulse = true,
  className = '',
}: NotificationBadgeProps) {
  // Don't render if count is 0 and showZero is false
  if (count === 0 && !showZero) {
    return null;
  }

  // Auto-select variant based on count
  const autoVariant = count === 0 ? 'success' : count > 10 ? 'alert' : variant;
  const style = variantStyles[autoVariant];
  const sizeStyle = sizeStyles[size];

  // Format display text
  const displayText = count > max ? `${max}+` : count.toString();

  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 15,
      }}
      className={`inline-flex items-center justify-center font-black text-white rounded-full ${sizeStyle.ring} ring-white ${className}`}
      style={{
        minWidth: sizeStyle.minWidth,
        height: sizeStyle.height,
        padding: sizeStyle.padding,
        fontSize: sizeStyle.fontSize,
        background: style.background,
        boxShadow: style.shadow,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <motion.span
        animate={
          pulse && count > 0
            ? {
                scale: [1, 1.15, 1],
              }
            : {}
        }
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {displayText}
      </motion.span>
    </motion.span>
  );
}

/**
 * Dot Badge - Minimal notification indicator
 */
interface DotBadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
}

const dotSizes = {
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
};

export function DotBadge({
  variant = 'alert',
  size = 'md',
  pulse = true,
  className = '',
}: DotBadgeProps) {
  const style = variantStyles[variant];

  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`relative inline-flex ${dotSizes[size]} rounded-full ${className}`}
      style={{
        background: style.background,
        boxShadow: style.shadow,
      }}
    >
      {pulse && (
        <span
          className="absolute inset-0 rounded-full animate-ping opacity-75"
          style={{
            background: style.background,
          }}
        />
      )}
    </motion.span>
  );
}

/**
 * Icon Badge - Badge with custom icon
 */
interface IconBadgeProps {
  icon: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

export function IconBadge({
  icon,
  variant = 'alert',
  size = 'md',
  className = '',
}: IconBadgeProps) {
  const style = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  return (
    <motion.span
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 15,
      }}
      className={`inline-flex items-center justify-center text-white rounded-full ring-2 ring-white ${className}`}
      style={{
        width: sizeStyle.height,
        height: sizeStyle.height,
        background: style.background,
        boxShadow: style.shadow,
      }}
    >
      {icon}
    </motion.span>
  );
}
