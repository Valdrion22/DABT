/**
 * KPI Card - Shared Component
 * 
 * Reusable metric card for displaying key performance indicators
 * Used across teacher and principal dashboards
 * 
 * Features:
 * - Large number display with trend indicator
 * - Icon with custom color
 * - Click interaction support
 * - Hover effects
 * - Loading state
 * - Mobile-optimized
 */

'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface KPICardProps {
  label: string;
  labelAr?: string;
  value: string | number;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  icon: LucideIcon;
  color: string;
  bgColor: string;
  onClick?: () => void;
  isLoading?: boolean;
  className?: string;
  badge?: number;
  subtitle?: string;
}

export const KPICard = memo(function KPICard({
  label,
  labelAr,
  value,
  trend,
  trendDirection = 'neutral',
  icon: Icon,
  color,
  bgColor,
  onClick,
  isLoading = false,
  className,
  badge,
  subtitle,
}: KPICardProps) {
  const isClickable = !!onClick;

  const TrendIcon = 
    trendDirection === 'up' ? TrendingUp :
    trendDirection === 'down' ? TrendingDown :
    Minus;

  const trendColor = 
    trendDirection === 'up' ? 'text-green-600' :
    trendDirection === 'down' ? 'text-red-600' :
    'text-slate-500';

  return (
    <motion.div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-white',
        'border border-slate-200/60',
        'shadow-sm hover:shadow-md transition-all duration-300',
        isClickable && 'cursor-pointer active:scale-[0.98]',
        className
      )}
      onClick={onClick}
      whileHover={isClickable ? { y: -2 } : undefined}
      whileTap={isClickable ? { scale: 0.98 } : undefined}
    >
      {/* Background gradient */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{ background: `linear-gradient(135deg, ${color} 0%, transparent 100%)` }}
      />

      <div className="relative p-6">
        {/* Header: Icon + Badge */}
        <div className="flex items-start justify-between mb-4">
          <div 
            className="p-3 rounded-xl"
            style={{ backgroundColor: bgColor }}
          >
            <Icon 
              className="w-6 h-6" 
              style={{ color }}
              strokeWidth={2}
            />
          </div>

          {badge !== undefined && badge > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="px-2.5 py-1 rounded-full bg-red-500 text-white text-xs font-semibold"
            >
              {badge}
            </motion.div>
          )}
        </div>

        {/* Value */}
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-8 w-24 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
          </div>
        ) : (
          <>
            <div className="mb-2">
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {value}
              </div>
              {trend && (
                <div className={cn('flex items-center gap-1 text-sm font-medium', trendColor)}>
                  <TrendIcon className="w-4 h-4" />
                  <span>{trend}</span>
                </div>
              )}
            </div>

            {/* Label */}
            <div className="text-sm text-slate-600 font-medium">
              {labelAr || label}
            </div>

            {/* Subtitle */}
            {subtitle && (
              <div className="text-xs text-slate-500 mt-1">
                {subtitle}
              </div>
            )}
          </>
        )}
      </div>

      {/* Click indicator */}
      {isClickable && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </motion.div>
  );
});
