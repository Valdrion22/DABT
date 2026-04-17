/**
 * Metric Card Component
 * Modern SaaS aesthetic for KPI/metric display
 * 
 * Features:
 * - Glass morphism with subtle backdrop blur
 * - Top accent glow instead of full borders
 * - Large, readable numbers with tabular figures
 * - Squircle icon backgrounds
 * - 8px grid system for spacing
 * - Refined color palette
 */

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  /** Metric label/title */
  label: string;
  /** Primary metric value */
  value: string | number;
  /** Optional secondary value (e.g., "/ 24") */
  valueSuffix?: string;
  /** Optional change indicator (e.g., "+2.1% from yesterday") */
  change?: string;
  /** Change direction for styling */
  changeType?: 'positive' | 'negative' | 'neutral';
  /** Optional icon */
  icon?: LucideIcon;
  /** Color theme */
  theme?: 'violet' | 'blue' | 'emerald' | 'amber' | 'rose';
  /** Optional click handler */
  onClick?: () => void;
  /** Optional className */
  className?: string;
}

// Theme-based styling configuration with modern gradients
const themeConfig = {
  violet: {
    accentGlow: 'from-violet-500/30 via-purple-500/20 to-transparent',
    iconBg: 'bg-gradient-to-br from-violet-50 to-purple-50',
    iconColor: 'text-violet-600',
    valueColor: 'text-violet-600',
    iconBgDuotone: 'bg-gradient-to-br from-violet-100/50 to-purple-100/30',
    hoverGlow: 'hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.4)]',
  },
  blue: {
    accentGlow: 'from-blue-500/30 via-cyan-500/20 to-transparent',
    iconBg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
    iconColor: 'text-blue-600',
    valueColor: 'text-blue-600',
    iconBgDuotone: 'bg-gradient-to-br from-blue-100/50 to-cyan-100/30',
    hoverGlow: 'hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.4)]',
  },
  emerald: {
    accentGlow: 'from-emerald-500/30 via-green-500/20 to-transparent',
    iconBg: 'bg-gradient-to-br from-emerald-50 to-green-50',
    iconColor: 'text-emerald-600',
    valueColor: 'text-emerald-600',
    iconBgDuotone: 'bg-gradient-to-br from-emerald-100/50 to-green-100/30',
    hoverGlow: 'hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.4)]',
  },
  amber: {
    accentGlow: 'from-amber-500/30 via-orange-500/20 to-transparent',
    iconBg: 'bg-gradient-to-br from-amber-50 to-orange-50',
    iconColor: 'text-amber-600',
    valueColor: 'text-amber-600',
    iconBgDuotone: 'bg-gradient-to-br from-amber-100/50 to-orange-100/30',
    hoverGlow: 'hover:shadow-[0_0_40px_-10px_rgba(245,158,11,0.4)]',
  },
  rose: {
    accentGlow: 'from-purple-500/30 via-indigo-500/20 to-transparent',
    iconBg: 'bg-gradient-to-br from-purple-50 to-indigo-50',
    iconColor: 'text-purple-600',
    valueColor: 'text-purple-600',
    iconBgDuotone: 'bg-gradient-to-br from-purple-100/50 to-indigo-100/30',
    hoverGlow: 'hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.4)]',
  },
} as const;

// Change type styling
const changeTypeConfig = {
  positive: 'text-emerald-600',
  negative: 'text-rose-600',
  neutral: 'text-slate-500',
} as const;

export function MetricCard({
  label,
  value,
  valueSuffix,
  change,
  changeType = 'neutral',
  icon: Icon,
  theme = 'violet',
  onClick,
  className,
}: MetricCardProps) {
  const config = themeConfig[theme];
  const isInteractive = !!onClick;

  return (
    <article
      className={cn(
        // Base layout - 8px grid system (p-6 = 24px)
        'relative overflow-hidden p-6',
        // Premium glass morphism with enhanced blur
        'bg-gradient-to-br from-white/95 via-white/90 to-white/85',
        'backdrop-blur-xl backdrop-saturate-150',
        // Elegant rounded corners
        'rounded-2xl',
        // Sophisticated multi-layer border
        'border border-white/60',
        'shadow-[0_0_0_1px_rgba(0,0,0,0.03)]',
        // Premium layered shadows for depth
        'shadow-[0_2px_8px_-2px_rgba(0,0,0,0.08),0_4px_16px_-4px_rgba(0,0,0,0.04)]',
        // Smooth transitions
        'transition-all duration-300 ease-out',
        // Hover state for interactive cards with premium feel
        isInteractive && [
          'cursor-pointer group',
          'hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12),0_12px_48px_-8px_rgba(0,0,0,0.08)]',
          'hover:border-white/80',
          'hover:-translate-y-1 hover:scale-[1.02]',
          'active:translate-y-0 active:scale-100',
          config.hoverGlow,
        ],
        className
      )}
      onClick={onClick}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
    >
      {/* Premium top accent with animated gradient glow */}
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-[4px] overflow-hidden rounded-t-2xl'
        )}
        aria-hidden="true"
      >
        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-r',
            config.accentGlow
          )}
          style={{
            animation: 'gradient-shift 8s ease infinite',
            backgroundSize: '200% 100%',
          }}
        />
      </div>

      {/* Subtle inner glow for premium feel */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: 'radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.04), transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Header: Label + Icon */}
      <div className="flex items-center justify-between mb-5 relative z-10">
        {/* Label - refined typography */}
        <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90">
          {label}
        </h3>

        {/* Premium icon with enhanced squircle and glow */}
        {Icon && (
          <div className="relative flex-shrink-0 group/icon">
            {/* Animated glow effect on hover */}
            <div
              className={cn(
                'absolute inset-0 rounded-[10px] blur-lg opacity-0 group-hover/icon:opacity-60 transition-opacity duration-500',
                config.iconBg
              )}
              aria-hidden="true"
            />
            {/* Gradient background layer with shimmer */}
            <div
              className={cn(
                'absolute inset-0 rounded-[10px] transition-transform duration-300 group-hover/icon:scale-110',
                config.iconBgDuotone
              )}
              aria-hidden="true"
            />
            {/* Icon container with micro-interaction */}
            <div
              className={cn(
                'relative flex h-9 w-9 items-center justify-center',
                'rounded-[10px] transition-all duration-300',
                'group-hover/icon:scale-105 group-hover/icon:rotate-3',
                config.iconBg
              )}
            >
              <Icon
                className={cn(
                  'h-[18px] w-[18px] transition-all duration-300',
                  'group-hover/icon:scale-110',
                  config.iconColor
                )}
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>

      {/* Value - premium typography with subtle animation */}
      <div className="flex items-baseline gap-2 mb-4 relative z-10">
        <span
          className={cn(
            'text-4xl font-bold leading-none tracking-tight',
            'tabular-nums transition-all duration-300',
            'group-hover:scale-105 group-hover:tracking-normal',
            config.valueColor
          )}
          style={{
            textShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
        >
          {value}
        </span>
        {valueSuffix && (
          <span className="text-xl font-semibold text-slate-400/80 leading-none transition-colors duration-300 group-hover:text-slate-500">
            {valueSuffix}
          </span>
        )}
      </div>

      {/* Change indicator - elegant with smooth animations */}
      {change && (
        <div className="flex items-center gap-2 relative z-10">
          {changeType === 'positive' && (
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500/20 blur-sm rounded-full" aria-hidden="true" />
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                className="relative flex-shrink-0 animate-bounce-subtle"
                aria-hidden="true"
              >
                <path
                  d="M7 10V4M7 4L4 7M7 4L10 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-emerald-600"
                />
              </svg>
            </div>
          )}
          {changeType === 'negative' && (
            <div className="relative">
              <div className="absolute inset-0 bg-rose-500/20 blur-sm rounded-full" aria-hidden="true" />
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                className="relative flex-shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M7 4V10M7 10L4 7M7 10L10 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-rose-600"
                />
              </svg>
            </div>
          )}
          <p
            className={cn(
              'text-[13px] font-semibold leading-tight tracking-wide',
              'transition-colors duration-300',
              changeTypeConfig[changeType]
            )}
          >
            {change}
          </p>
        </div>
      )}
    </article>
  );
}
