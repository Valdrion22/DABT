/**
 * Alert Card Component
 * Modern SaaS aesthetic inspired by Linear, Stripe, and Framer
 * 
 * Features:
 * - Glass morphism with subtle backdrop blur
 * - Squircle icon backgrounds with duotone styling
 * - Thin status indicator bar (3px)
 * - 8px grid system for spacing
 * - Refined color palette (muted tones)
 */

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertCardProps {
  /** Alert title */
  title: string;
  /** Alert description */
  description: string;
  /** Icon component from lucide-react */
  icon: LucideIcon;
  /** Alert severity level */
  severity: 'attention' | 'urgent' | 'positive' | 'info';
  /** Optional click handler */
  onClick?: () => void;
  /** Optional className for customization */
  className?: string;
}

// Severity-based styling configuration
const severityConfig = {
  attention: {
    // Soft Amber / Gold
    indicatorColor: 'bg-amber-400',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    iconBgDuotone: 'bg-amber-100/40',
  },
  urgent: {
    // Muted Rose / Coral
    indicatorColor: 'bg-rose-400',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    iconBgDuotone: 'bg-rose-100/40',
  },
  positive: {
    // Emerald / Sage
    indicatorColor: 'bg-emerald-400',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    iconBgDuotone: 'bg-emerald-100/40',
  },
  info: {
    // Soft Blue
    indicatorColor: 'bg-blue-400',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    iconBgDuotone: 'bg-blue-100/40',
  },
} as const;

export function AlertCard({
  title,
  description,
  icon: Icon,
  severity,
  onClick,
  className,
}: AlertCardProps) {
  const config = severityConfig[severity];
  const isInteractive = !!onClick;

  return (
    <article
      className={cn(
        // Base layout - 8px grid system (p-6 = 24px, gap-4 = 16px)
        'relative flex items-start gap-5 p-6',
        // Premium glass morphism with gradient
        'bg-gradient-to-br from-white/95 via-white/90 to-white/85',
        'backdrop-blur-xl backdrop-saturate-150',
        // Elegant rounded corners
        'rounded-2xl',
        // Sophisticated multi-layer border
        'border border-white/60',
        'shadow-[0_0_0_1px_rgba(0,0,0,0.03)]',
        // Premium layered shadows
        'shadow-[0_2px_8px_-2px_rgba(0,0,0,0.08),0_4px_16px_-4px_rgba(0,0,0,0.04)]',
        // Smooth transitions
        'transition-all duration-300 ease-out',
        // Hover state with premium interactions
        isInteractive && [
          'cursor-pointer group',
          'hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12),0_12px_48px_-8px_rgba(0,0,0,0.08)]',
          'hover:border-white/80',
          'hover:-translate-y-1 hover:scale-[1.01]',
          'active:translate-y-0 active:scale-100',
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
      {/* Premium status indicator with animated glow */}
      <div
        className={cn(
          'absolute left-0 top-5 bottom-5 w-1 rounded-r-full',
          'transition-all duration-300',
          'group-hover:w-1.5 group-hover:shadow-lg',
          config.indicatorColor
        )}
        aria-hidden="true"
      >
        <div
          className={cn(
            'absolute inset-0 rounded-r-full blur-sm opacity-60 animate-pulse-slow',
            config.indicatorColor
          )}
          aria-hidden="true"
        />
      </div>

      {/* Subtle inner glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: 'radial-gradient(circle at 0% 50%, rgba(139, 92, 246, 0.02), transparent 60%)',
        }}
        aria-hidden="true"
      />

      {/* Premium icon with enhanced effects and animations */}
      <div className="relative flex-shrink-0 group/icon">
        {/* Animated outer glow on hover */}
        <div
          className={cn(
            'absolute -inset-2 rounded-[14px] blur-xl opacity-0 group-hover/icon:opacity-30 transition-all duration-500',
            config.iconBg
          )}
          aria-hidden="true"
        />
        {/* Duotone background layer with shimmer effect */}
        <div
          className={cn(
            'absolute inset-0 rounded-[12px]',
            'transition-all duration-300',
            'group-hover/icon:scale-110 group-hover/icon:rotate-2',
            config.iconBgDuotone
          )}
          aria-hidden="true"
        />
        {/* Main icon container with micro-interactions */}
        <div
          className={cn(
            'relative flex h-11 w-11 items-center justify-center',
            'rounded-[12px] transition-all duration-300',
            'group-hover/icon:scale-105 group-hover/icon:-rotate-3',
            'shadow-sm',
            config.iconBg
          )}
        >
          <Icon
            className={cn(
              'h-[22px] w-[22px]',
              'transition-all duration-300',
              'group-hover/icon:scale-110',
              config.iconColor
            )}
            strokeWidth={2.5}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Content with refined typography */}
      <div className="flex-1 min-w-0 pt-1 relative z-10">
        {/* Title - premium typography with subtle animation */}
        <h3 className="text-[15px] font-bold text-slate-900 leading-tight mb-2 tracking-tight transition-colors duration-300 group-hover:text-slate-950">
          {title}
        </h3>
        {/* Description - elegant, readable */}
        <p className="text-[13px] text-slate-600 leading-relaxed tracking-wide transition-colors duration-300 group-hover:text-slate-700">
          {description}
        </p>
      </div>

      {/* Premium action indicator with smooth animation */}
      {isInteractive && (
        <div
          className="flex-shrink-0 text-slate-300 transition-all duration-300 group-hover:text-slate-500 group-hover:translate-x-1"
          aria-hidden="true"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-sm"
          >
            <path
              d="M6.75 13.5L11.25 9L6.75 4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </article>
  );
}
