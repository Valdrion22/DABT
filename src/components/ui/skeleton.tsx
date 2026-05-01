/**
 * Apple-Inspired Skeleton Loading System
 * 
 * Premium loading states with Apple's signature polish
 * Features:
 * - Ultra-smooth shimmer animations
 * - Subtle, elegant appearance
 * - Sophisticated color palette
 * - Precise timing and easing
 * - Content-aware shapes
 * 
 * @version 3.0.0 - Apple Premium Edition
 */

'use client';

import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════
// BASE SKELETON COMPONENT - APPLE STYLE
// ═══════════════════════════════════════════════════════════════════════════

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'shimmer' | 'pulse' | 'wave';
  delay?: number;
  style?: React.CSSProperties;
}

export function Skeleton({
  className,
  variant = 'shimmer',
  delay = 0,
  style,
}: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-xl overflow-hidden relative',
        // Apple's subtle gray palette
        'bg-gradient-to-r from-slate-100/80 via-slate-50/60 to-slate-100/80',
        variant === 'pulse' && 'animate-breathe',
        className
      )}
      style={{
        animationDelay: `${delay}ms`,
        animationTimingFunction: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
        ...style,
      }}
    >
      {variant === 'shimmer' && (
        <div 
          className="absolute inset-0 -translate-x-full animate-shimmer"
          style={{ 
            animationDelay: `${delay}ms`,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.8) 50%, transparent 100%)',
            animationTimingFunction: 'cubic-bezier(0.4, 0.0, 0.2, 1)'
          }}
        />
      )}
      {variant === 'wave' && (
        <div 
          className="absolute inset-0 -translate-x-full animate-wave"
          style={{ 
            animationDelay: `${delay}ms`,
            background: 'linear-gradient(90deg, transparent 0%, rgba(148,163,184,0.15) 50%, transparent 100%)',
            animationTimingFunction: 'cubic-bezier(0.4, 0.0, 0.2, 1)'
          }}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// HERO SECTIONS - APPLE PREMIUM
// ═══════════════════════════════════════════════════════════════════════════

export function DashboardHeroSkeleton() {
  return (
    <div className="mb-8 p-10 rounded-[28px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-2xl overflow-hidden relative animate-slideUp">
      {/* Apple's ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-white/[0.02]" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      
      <div className="relative z-10">
        {/* Title with Apple's precise spacing */}
        <Skeleton className="h-10 w-80 bg-white/[0.08] rounded-2xl mb-3 shadow-sm" variant="shimmer" delay={0} />
        <Skeleton className="h-6 w-[28rem] max-w-full bg-white/[0.05] rounded-xl mb-10" variant="shimmer" delay={100} />
        
        {/* Stats Grid with Apple's card style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i} 
              className="p-6 rounded-[20px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.08] shadow-lg animate-slideUp"
              style={{ animationDelay: `${200 + i * 100}ms` }}
            >
              <Skeleton className="h-3 w-20 bg-white/[0.12] rounded-lg mb-4" variant="wave" delay={200 + i * 100} />
              <Skeleton className="h-11 w-28 bg-white/[0.15] rounded-xl mb-2 shadow-sm" variant="wave" delay={250 + i * 100} />
              <Skeleton className="h-3 w-24 bg-white/[0.08] rounded-lg" variant="wave" delay={300 + i * 100} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageHeaderSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div className="mb-10 animate-slideUp" style={{ animationDelay: `${delay}ms` }}>
      <Skeleton className="h-11 w-72 rounded-2xl mb-3 shadow-sm" variant="shimmer" delay={delay} />
      <Skeleton className="h-5 w-[32rem] max-w-full rounded-xl opacity-60" variant="shimmer" delay={delay + 80} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CARDS - APPLE PREMIUM DESIGN
// ═══════════════════════════════════════════════════════════════════════════

export function StatCardSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[22px] p-7 border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-500 animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Apple's precise spacing and sizing */}
      <Skeleton className="h-12 w-24 rounded-2xl mb-4 shadow-sm" variant="shimmer" delay={delay} />
      <Skeleton className="h-4 w-36 rounded-xl mb-5 opacity-70" variant="shimmer" delay={delay + 80} />
      <div className="space-y-3">
        <Skeleton className="h-2 w-full rounded-full shadow-inner" variant="wave" delay={delay + 150} />
        <div className="flex justify-between items-center">
          <Skeleton className="h-3 w-14 rounded-lg opacity-60" variant="pulse" delay={delay + 200} />
          <Skeleton className="h-3 w-14 rounded-lg opacity-60" variant="pulse" delay={delay + 250} />
        </div>
      </div>
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <StatCardSkeleton key={i} delay={i * 100} />
      ))}
    </div>
  );
}

export function StudentCardSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[24px] border border-slate-200/60 p-7 shadow-sm hover:shadow-xl transition-all duration-500 animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Apple's card header */}
      <div className="flex items-start gap-5 mb-6">
        <Skeleton className="w-[72px] h-[72px] rounded-[20px] flex-shrink-0 shadow-md" variant="pulse" delay={delay} />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-44 rounded-xl shadow-sm" variant="shimmer" delay={delay + 80} />
          <Skeleton className="h-4 w-32 rounded-lg opacity-60" variant="shimmer" delay={delay + 150} />
        </div>
      </div>
      
      {/* Content with Apple's subtle dividers */}
      <div className="space-y-3 mb-6 pb-6 border-b border-slate-100/80">
        <Skeleton className="h-4 w-full rounded-lg opacity-70" variant="wave" delay={delay + 220} />
        <Skeleton className="h-4 w-5/6 rounded-lg opacity-60" variant="wave" delay={delay + 280} />
      </div>
      
      {/* Apple-style action buttons */}
      <div className="flex gap-3">
        <Skeleton className="flex-1 h-12 rounded-[14px] shadow-sm" variant="shimmer" delay={delay + 350} />
        <Skeleton className="flex-1 h-12 rounded-[14px] shadow-sm" variant="shimmer" delay={delay + 420} />
      </div>
    </div>
  );
}

export function KPICardSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-slate-200/60 p-7 shadow-sm animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-5">
        <Skeleton className="w-14 h-14 rounded-[16px] shadow-md" variant="pulse" delay={delay} />
      </div>
      <Skeleton className="h-10 w-28 rounded-2xl mb-2 shadow-sm" variant="shimmer" delay={delay + 80} />
      <Skeleton className="h-4 w-36 rounded-xl opacity-60" variant="shimmer" delay={delay + 150} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LISTS & TABLES - APPLE REFINED
// ═══════════════════════════════════════════════════════════════════════════

export function ListItemSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="flex items-center gap-5 p-6 rounded-[20px] bg-white/95 backdrop-blur-xl border border-slate-200/60 shadow-sm hover:shadow-lg transition-all duration-500 animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <Skeleton className="w-16 h-16 rounded-[18px] flex-shrink-0 shadow-md" variant="pulse" delay={delay} />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-5 w-52 rounded-xl shadow-sm" variant="shimmer" delay={delay + 80} />
        <Skeleton className="h-4 w-40 rounded-lg opacity-60" variant="shimmer" delay={delay + 150} />
      </div>
      <Skeleton className="w-28 h-11 rounded-[14px] shadow-sm" variant="wave" delay={delay + 220} />
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-[24px] border border-slate-200/60 overflow-hidden shadow-sm animate-slideUp">
      {/* Apple-style table header */}
      <div className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50/80 to-white/50 px-7 py-5">
        <div className="grid gap-8" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-28 rounded-lg opacity-70" variant="shimmer" delay={i * 60} />
          ))}
        </div>
      </div>
      
      {/* Table rows with Apple's subtle hover states */}
      <div className="divide-y divide-slate-100/80">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div 
            key={rowIndex} 
            className="px-7 py-5 hover:bg-slate-50/40 transition-colors duration-300 animate-slideUp"
            style={{ animationDelay: `${150 + rowIndex * 80}ms` }}
          >
            <div className="grid gap-8 items-center" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton 
                  key={colIndex} 
                  className={cn(
                    "h-4 rounded-lg",
                    colIndex === 0 ? "w-3/4 shadow-sm" : "w-full opacity-70"
                  )}
                  variant="wave"
                  delay={150 + rowIndex * 80 + colIndex * 30}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SPECIALIZED COMPONENTS - APPLE PREMIUM
// ═══════════════════════════════════════════════════════════════════════════

export function BehaviorIncidentSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[24px] border border-slate-200/60 p-7 shadow-sm hover:shadow-xl transition-all duration-500 animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-5 mb-6">
        <Skeleton className="w-16 h-16 rounded-[18px] flex-shrink-0 shadow-md" variant="pulse" delay={delay} />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-48 rounded-xl shadow-sm" variant="shimmer" delay={delay + 80} />
          <Skeleton className="h-4 w-40 rounded-lg opacity-60" variant="shimmer" delay={delay + 150} />
        </div>
        <Skeleton className="w-24 h-8 rounded-full shadow-sm" variant="wave" delay={delay + 220} />
      </div>
      
      <div className="space-y-3 mb-6 pb-6 border-b border-slate-100/80">
        <Skeleton className="h-4 w-full rounded-lg opacity-70" variant="wave" delay={delay + 290} />
        <Skeleton className="h-4 w-11/12 rounded-lg opacity-60" variant="wave" delay={delay + 350} />
        <Skeleton className="h-4 w-4/5 rounded-lg opacity-50" variant="wave" delay={delay + 410} />
      </div>
      
      <div className="flex items-center gap-5">
        <Skeleton className="h-4 w-28 rounded-lg opacity-60" variant="shimmer" delay={delay + 480} />
        <Skeleton className="h-4 w-36 rounded-lg opacity-60" variant="shimmer" delay={delay + 540} />
      </div>
    </div>
  );
}

export function IncidentListSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <BehaviorIncidentSkeleton key={i} delay={i * 80} />
      ))}
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-5 p-6 rounded-[22px] bg-gradient-to-br from-white via-slate-50/30 to-white border border-slate-200/60 shadow-sm hover:shadow-lg transition-all duration-500 animate-slideUp"
          style={{ animationDelay: `${i * 90}ms` }}
        >
          <Skeleton className="w-14 h-14 rounded-[16px] flex-shrink-0 shadow-md" variant="pulse" delay={i * 90} />
          <Skeleton className="w-16 h-16 rounded-[18px] flex-shrink-0 shadow-md" variant="pulse" delay={i * 90 + 70} />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-40 rounded-xl shadow-sm" variant="shimmer" delay={i * 90 + 140} />
            <Skeleton className="h-4 w-28 rounded-lg opacity-60" variant="shimmer" delay={i * 90 + 210} />
          </div>
          <Skeleton className="w-20 h-11 rounded-[14px] shadow-sm" variant="wave" delay={i * 90 + 280} />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[24px] border border-slate-200/60 p-7 shadow-sm animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-8">
        <Skeleton className="h-7 w-44 rounded-xl shadow-sm" variant="shimmer" delay={delay} />
        <Skeleton className="h-5 w-28 rounded-lg opacity-60" variant="shimmer" delay={delay + 80} />
      </div>
      
      {/* Apple-style chart bars */}
      <div className="h-72 flex items-end justify-between gap-4">
        {Array.from({ length: 7 }).map((_, i) => {
          const height = Math.random() * 60 + 40;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-3">
              <Skeleton
                className="w-full rounded-t-[12px] shadow-sm"
                style={{ height: `${height}%` }}
                variant="wave"
                delay={delay + 150 + i * 100}
              />
              <Skeleton className="h-3 w-10 rounded-lg opacity-60" variant="pulse" delay={delay + 200 + i * 100} />
            </div>
          );
        })}
      </div>
      
      {/* Legend with Apple's spacing */}
      <div className="flex items-center justify-center gap-8 mt-8 pt-7 border-t border-slate-100/80">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-5 h-5 rounded-lg shadow-sm" variant="pulse" delay={delay + 850 + i * 70} />
            <Skeleton className="h-3 w-20 rounded-lg opacity-60" variant="shimmer" delay={delay + 920 + i * 70} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AttendanceGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 9 }).map((_, i) => (
        <div 
          key={i} 
          className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-slate-200/60 p-6 shadow-sm hover:shadow-lg transition-all duration-500 animate-slideUp"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="flex items-center gap-5 mb-5">
            <Skeleton className="w-16 h-16 rounded-[18px] flex-shrink-0 shadow-md" variant="pulse" delay={i * 80} />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-40 rounded-xl shadow-sm" variant="shimmer" delay={i * 80 + 70} />
              <Skeleton className="h-4 w-32 rounded-lg opacity-60" variant="shimmer" delay={i * 80 + 140} />
            </div>
          </div>
          
          <div className="flex gap-3">
            <Skeleton className="flex-1 h-13 rounded-[14px] shadow-sm" variant="wave" delay={i * 80 + 210} />
            <Skeleton className="flex-1 h-13 rounded-[14px] shadow-sm" variant="wave" delay={i * 80 + 280} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchBarSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="flex gap-4 mb-8 animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <Skeleton className="flex-1 h-13 rounded-[16px] shadow-sm" variant="shimmer" delay={delay} />
      <Skeleton className="w-40 h-13 rounded-[16px] shadow-sm" variant="shimmer" delay={delay + 80} />
      <Skeleton className="w-13 h-13 rounded-[16px] shadow-sm" variant="wave" delay={delay + 150} />
    </div>
  );
}

export function QuickActionsSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-10">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div 
          key={i} 
          className="p-7 rounded-[22px] bg-white/95 backdrop-blur-xl border border-slate-200/60 shadow-sm hover:shadow-lg transition-all duration-500 animate-slideUp"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <Skeleton className="h-14 w-14 rounded-[16px] mb-5 shadow-md" variant="shimmer" delay={i * 80} />
          <Skeleton className="h-4 w-28 rounded-xl shadow-sm" variant="shimmer" delay={i * 80 + 70} />
        </div>
      ))}
    </div>
  );
}

export function ExitRequestSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[24px] border border-slate-200/60 p-7 shadow-sm hover:shadow-xl transition-all duration-500 animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-5">
          <Skeleton className="w-16 h-16 rounded-[18px] flex-shrink-0 shadow-md" variant="pulse" delay={delay} />
          <div className="space-y-3">
            <Skeleton className="h-5 w-40 rounded-xl shadow-sm" variant="shimmer" delay={delay + 80} />
            <Skeleton className="h-4 w-32 rounded-lg opacity-60" variant="shimmer" delay={delay + 150} />
          </div>
        </div>
        <Skeleton className="w-28 h-8 rounded-full shadow-sm" variant="wave" delay={delay + 220} />
      </div>
      
      <div className="space-y-3 mb-6 p-5 rounded-[18px] bg-slate-50/60">
        <Skeleton className="h-4 w-full rounded-lg opacity-70" variant="wave" delay={delay + 290} />
        <Skeleton className="h-4 w-5/6 rounded-lg opacity-60" variant="wave" delay={delay + 350} />
        <Skeleton className="h-4 w-3/5 rounded-lg opacity-50" variant="wave" delay={delay + 410} />
      </div>
      
      <div className="flex gap-4">
        <Skeleton className="flex-1 h-13 rounded-[14px] shadow-sm" variant="shimmer" delay={delay + 480} />
        <Skeleton className="flex-1 h-13 rounded-[14px] shadow-sm" variant="shimmer" delay={delay + 550} />
      </div>
    </div>
  );
}

export function ScheduleCardSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="bg-white/95 backdrop-blur-xl rounded-[24px] border border-slate-200/60 p-7 shadow-sm animate-slideUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-6 pb-5 border-b border-slate-100/80">
        <Skeleton className="h-7 w-40 rounded-xl shadow-sm" variant="shimmer" delay={delay} />
        <Skeleton className="h-5 w-28 rounded-lg opacity-60" variant="shimmer" delay={delay + 80} />
      </div>
      
      <div className="space-y-4">
        {[0, 1, 2, 3].map((i) => (
          <div 
            key={i} 
            className="flex items-center gap-5 p-5 rounded-[18px] bg-gradient-to-br from-slate-50/60 to-white border border-slate-100/60"
          >
            <Skeleton className="w-14 h-14 rounded-[16px] flex-shrink-0 shadow-md" variant="pulse" delay={delay + 150 + i * 90} />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32 rounded-lg shadow-sm" variant="shimmer" delay={delay + 220 + i * 90} />
              <Skeleton className="h-3 w-40 rounded-lg opacity-60" variant="shimmer" delay={delay + 290 + i * 90} />
            </div>
            <Skeleton className="w-20 h-9 rounded-[12px] shadow-sm" variant="wave" delay={delay + 360 + i * 90} />
          </div>
        ))}
      </div>
    </div>
  );
}
