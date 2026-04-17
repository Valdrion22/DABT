/**
 * Statistical metric card component
 * Displays a key metric with optional trend indicator
 */

import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  /** Metric title (e.g., "ATTENDANCE RATE") */
  title: string;
  /** Metric value (e.g., "83.3%") */
  value: string;
  /** Optional secondary text (e.g., "of 24") */
  subtitle?: string;
  /** Optional change indicator (e.g., "+2.1% from yesterday") */
  change?: string;
  /** Direction of change */
  trend?: 'up' | 'down';
  /** Theme color for the card */
  color: 'purple' | 'red' | 'blue' | 'orange';
  /** Optional icon to display */
  icon?: LucideIcon;
  /** Optional CSS classes */
  className?: string;
  /** Optional test ID */
  testId?: string;
}

// Color configuration for stat cards
const STAT_CARD_COLORS = {
  purple: {
    bg: 'bg-gradient-to-br from-purple-50 to-purple-100/50',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    valueColor: 'text-purple-600',
    border: 'border-purple-200/50',
    icon: 'text-purple-300',
  },
  red: {
    bg: 'bg-gradient-to-br from-red-50 to-red-100/50',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    valueColor: 'text-red-600',
    border: 'border-red-200/50',
    icon: 'text-red-300',
  },
  blue: {
    bg: 'bg-gradient-to-br from-blue-50 to-blue-100/50',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    valueColor: 'text-blue-600',
    border: 'border-blue-200/50',
    icon: 'text-blue-300',
  },
  orange: {
    bg: 'bg-gradient-to-br from-orange-50 to-orange-100/50',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    valueColor: 'text-orange-600',
    border: 'border-orange-200/50',
    icon: 'text-orange-300',
  },
} as const;

/**
 * Statistical card with color-coded background and optional trend
 * Memoized to prevent unnecessary re-renders
 */
export const StatCard = memo(function StatCard({
  title,
  value,
  subtitle,
  change,
  trend,
  color,
  icon: Icon,
  className,
  testId,
}: StatCardProps) {
  const colors = STAT_CARD_COLORS[color];

  return (
    <div
      data-testid={testId}
      className={cn(
        'rounded-[var(--radius-lg)] border p-6 shadow-[var(--shadow-sm)]',
        'hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200',
        'relative overflow-hidden',
        colors.bg,
        colors.border,
        className
      )}
    >
      {/* Background icon decoration */}
      {Icon && (
        <div className="absolute top-4 right-4 opacity-20" aria-hidden="true">
          <Icon className={cn('w-8 h-8', colors.icon)} />
        </div>
      )}

      {/* Title */}
      <p className="text-xs font-semibold text-zinc-500 mb-2 tracking-wide uppercase">
        {title}
      </p>

      {/* Value and subtitle */}
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-bold text-zinc-900">{value}</p>
        {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
      </div>

      {/* Trend indicator */}
      {change && (
        <div className="flex items-center gap-1 mt-2">
          {trend === 'up' && (
            <TrendingUp className="w-3 h-3 text-green-600" aria-hidden="true" />
          )}
          {trend === 'down' && (
            <TrendingDown className="w-3 h-3 text-red-600" aria-hidden="true" />
          )}
          <p
            className={cn(
              'text-xs font-medium',
              trend === 'up' && 'text-green-600',
              trend === 'down' && 'text-red-600'
            )}
          >
            {change}
          </p>
        </div>
      )}
    </div>
  );
});
