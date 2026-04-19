'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
  variant?: 'default' | 'shimmer' | 'pulse' | 'wave';
  delay?: number;
}

/**
 * Base Skeleton Component - Apple & Duolingo-inspired loading state
 * Features smooth shimmer animation with breathing effect
 */
export function Skeleton({ className, style, variant = 'shimmer', delay = 0 }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-lg overflow-hidden relative',
        variant === 'shimmer' && 'bg-gradient-to-r from-slate-200/60 via-slate-100/40 to-slate-200/60',
        variant === 'pulse' && 'bg-slate-200/60 animate-skeletonPulse',
        variant === 'wave' && 'bg-slate-200/60',
        variant === 'default' && 'bg-slate-200/50',
        className
      )}
      style={{ 
        ...style,
        animationDelay: `${delay}ms`,
      }}
    >
      {/* Apple-style shimmer overlay */}
      {variant === 'shimmer' && (
        <div 
          className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent"
          style={{ animationDelay: `${delay}ms` }}
        />
      )}
      
      {/* Duolingo-style wave overlay */}
      {variant === 'wave' && (
        <div 
          className="absolute inset-0 -translate-x-full animate-wave bg-gradient-to-r from-transparent via-slate-300/40 to-transparent"
          style={{ animationDelay: `${delay}ms` }}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DASHBOARD COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Dashboard Hero Skeleton - Premium loading state for hero section
 * Apple-inspired smooth animations with staggered entrance
 */
export function DashboardHeroSkeleton() {
  return (
    <div className="mb-8 p-8 rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 shadow-xl overflow-hidden relative animate-slideUp">
      {/* Ambient glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent animate-breathe" />
      
      <div className="relative z-10">
        {/* Title */}
        <Skeleton className="h-9 w-72 bg-white/20 rounded-xl mb-4" variant="shimmer" delay={0} />
        
        {/* Subtitle */}
        <Skeleton className="h-5 w-96 max-w-full bg-white/15 rounded-lg mb-8" variant="shimmer" delay={100} />
        
        {/* Stats Grid with staggered animation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i} 
              className="p-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 animate-slideUp"
              style={{ animationDelay: `${200 + i * 80}ms` }}
            >
              <Skeleton className="h-4 w-20 bg-white/25 rounded-lg mb-3" variant="wave" delay={200 + i * 80} />
              <Skeleton className="h-10 w-24 bg-white/35 rounded-xl mb-2" variant="wave" delay={250 + i * 80} />
              <Skeleton className="h-3 w-28 bg-white/15 rounded-lg" variant="wave" delay={300 + i * 80} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Quick Actions Skeleton - Duolingo-style action button grid
 * Smooth staggered entrance with breathing animation
 */
export function QuickActionsSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div 
          key={i} 
          className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all animate-slideUp"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <Skeleton className="h-12 w-12 rounded-xl mb-4" variant="shimmer" delay={i * 60} />
          <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={i * 60 + 50} />
        </div>
      ))}
    </div>
  );
}

/**
 * Stats Cards Skeleton - Apple-inspired stat card loading
 * Smooth gradient background with breathing effect
 */
export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-slate-50 via-white to-slate-50/50 rounded-2xl p-6 border border-slate-200 shadow-sm animate-slideUp"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          {/* Value with shimmer */}
          <Skeleton className="h-10 w-20 rounded-xl mb-3" variant="shimmer" delay={i * 80} />
          
          {/* Label */}
          <Skeleton className="h-4 w-32 rounded-lg mb-4" variant="shimmer" delay={i * 80 + 50} />
          
          {/* Progress bar with wave animation */}
          <div className="space-y-2">
            <Skeleton className="h-2 w-full rounded-full" variant="wave" delay={i * 80 + 100} />
            <div className="flex justify-between">
              <Skeleton className="h-3 w-12 rounded" variant="pulse" delay={i * 80 + 150} />
              <Skeleton className="h-3 w-12 rounded" variant="pulse" delay={i * 80 + 200} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TABLE & LIST COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Table Skeleton - Apple-inspired data table loading
 * Smooth staggered row animations with shimmer effect
 */
export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-slideUp">
      {/* Header with shimmer */}
      <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-slate-50/50 p-5">
        <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-24 rounded-lg" variant="shimmer" delay={i * 40} />
          ))}
        </div>
      </div>
      
      {/* Rows with staggered entrance */}
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div 
            key={rowIndex} 
            className="p-5 hover:bg-slate-50/50 transition-colors animate-slideUp"
            style={{ animationDelay: `${100 + rowIndex * 60}ms` }}
          >
            <div className="grid gap-6 items-center" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton 
                  key={colIndex} 
                  className={cn(
                    "h-4 rounded-lg",
                    colIndex === 0 ? "w-3/4" : "w-full"
                  )}
                  variant="wave"
                  delay={100 + rowIndex * 60 + colIndex * 20}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * List Item Skeleton - Duolingo-style list item with avatar
 * Smooth entrance animation with shimmer
 */
export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all animate-slideUp">
      {/* Avatar with pulse */}
      <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" />
      
      {/* Content with shimmer */}
      <div className="flex-1 space-y-2.5">
        <Skeleton className="h-5 w-48 rounded-lg" variant="shimmer" delay={50} />
        <Skeleton className="h-4 w-36 rounded-lg" variant="shimmer" delay={100} />
      </div>
      
      {/* Action button */}
      <Skeleton className="w-24 h-10 rounded-xl" variant="wave" delay={150} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CARD COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Student Card Skeleton - Premium student card loading
 * Apple & Duolingo-style polish with smooth animations
 */
export function StudentCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg transition-all animate-slideUp">
      {/* Header with avatar */}
      <div className="flex items-start gap-4 mb-5">
        <Skeleton className="w-16 h-16 rounded-2xl flex-shrink-0" variant="pulse" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-5 w-36 rounded-lg" variant="shimmer" delay={50} />
          <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={100} />
        </div>
      </div>
      
      {/* Details with wave animation */}
      <div className="space-y-3 mb-4">
        <Skeleton className="h-4 w-full rounded-lg" variant="wave" delay={150} />
        <Skeleton className="h-4 w-4/5 rounded-lg" variant="wave" delay={200} />
      </div>
      
      {/* Footer actions */}
      <div className="flex gap-2 pt-4 border-t border-slate-100">
        <Skeleton className="flex-1 h-10 rounded-xl" variant="shimmer" delay={250} />
        <Skeleton className="flex-1 h-10 rounded-xl" variant="shimmer" delay={300} />
      </div>
    </div>
  );
}

/**
 * Behavior Incident Skeleton - Polished incident card
 * Smooth animations with severity badge
 */
export function BehaviorIncidentSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all animate-slideUp">
      {/* Header */}
      <div className="flex items-center gap-4 mb-5">
        <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-5 w-44 rounded-lg" variant="shimmer" delay={50} />
          <Skeleton className="h-4 w-36 rounded-lg" variant="shimmer" delay={100} />
        </div>
        <Skeleton className="w-20 h-7 rounded-full" variant="wave" delay={150} />
      </div>
      
      {/* Description with staggered lines */}
      <div className="space-y-2.5 mb-4">
        <Skeleton className="h-4 w-full rounded-lg" variant="wave" delay={200} />
        <Skeleton className="h-4 w-5/6 rounded-lg" variant="wave" delay={250} />
        <Skeleton className="h-4 w-3/4 rounded-lg" variant="wave" delay={300} />
      </div>
      
      {/* Footer metadata */}
      <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
        <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={350} />
        <Skeleton className="h-4 w-32 rounded-lg" variant="shimmer" delay={400} />
      </div>
    </div>
  );
}

/**
 * Schedule Card Skeleton - Apple-inspired schedule display
 * Smooth time slots with breathing animation
 */
export function ScheduleCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-slideUp">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
        <Skeleton className="h-6 w-36 rounded-lg" variant="shimmer" />
        <Skeleton className="h-5 w-24 rounded-lg" variant="shimmer" delay={50} />
      </div>
      
      {/* Time slots with staggered animation */}
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div 
            key={i} 
            className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-50/30 border border-slate-100 animate-slideUp"
            style={{ animationDelay: `${100 + i * 70}ms` }}
          >
            <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="pulse" delay={100 + i * 70} />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={150 + i * 70} />
              <Skeleton className="h-3 w-36 rounded-lg" variant="shimmer" delay={200 + i * 70} />
            </div>
            <Skeleton className="w-16 h-8 rounded-lg" variant="wave" delay={250 + i * 70} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SPECIALIZED COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Attendance Grid Skeleton - Premium attendance marking interface
 * Duolingo-style staggered grid animation
 */
export function AttendanceGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 9 }).map((_, i) => (
        <div 
          key={i} 
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all animate-slideUp"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {/* Student info */}
          <div className="flex items-center gap-4 mb-4">
            <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" delay={i * 60} />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-36 rounded-lg" variant="shimmer" delay={i * 60 + 50} />
              <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={i * 60 + 100} />
            </div>
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-3">
            <Skeleton className="flex-1 h-12 rounded-xl" variant="wave" delay={i * 60 + 150} />
            <Skeleton className="flex-1 h-12 rounded-xl" variant="wave" delay={i * 60 + 200} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Exit Request Skeleton - Apple-inspired exit request card
 * Smooth animations with status badge
 */
export function ExitRequestSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all animate-slideUp">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-4">
          <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" />
          <div className="space-y-2.5">
            <Skeleton className="h-5 w-36 rounded-lg" variant="shimmer" delay={50} />
            <Skeleton className="h-4 w-28 rounded-lg" variant="shimmer" delay={100} />
          </div>
        </div>
        <Skeleton className="w-24 h-7 rounded-full" variant="wave" delay={150} />
      </div>
      
      {/* Request details */}
      <div className="space-y-2.5 mb-5 p-4 rounded-xl bg-slate-50">
        <Skeleton className="h-4 w-full rounded-lg" variant="wave" delay={200} />
        <Skeleton className="h-4 w-4/5 rounded-lg" variant="wave" delay={250} />
        <Skeleton className="h-4 w-3/5 rounded-lg" variant="wave" delay={300} />
      </div>
      
      {/* Action buttons */}
      <div className="flex gap-3">
        <Skeleton className="flex-1 h-12 rounded-xl" variant="shimmer" delay={350} />
        <Skeleton className="flex-1 h-12 rounded-xl" variant="shimmer" delay={400} />
      </div>
    </div>
  );
}

/**
 * Leaderboard Skeleton - Premium leaderboard loading
 * Apple-style smooth entrance with rank badges
 */
export function LeaderboardSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 shadow-sm hover:shadow-md transition-all animate-slideUp"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          {/* Rank badge */}
          <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" variant="pulse" delay={i * 70} />
          
          {/* Avatar */}
          <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" variant="pulse" delay={i * 70 + 50} />
          
          {/* User info */}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-36 rounded-lg" variant="shimmer" delay={i * 70 + 100} />
            <Skeleton className="h-4 w-24 rounded-lg" variant="shimmer" delay={i * 70 + 150} />
          </div>
          
          {/* Score */}
          <Skeleton className="w-16 h-10 rounded-xl" variant="wave" delay={i * 70 + 200} />
        </div>
      ))}
    </div>
  );
}

/**
 * Chart Skeleton - Apple-inspired chart loading
 * Animated bars with varying heights and smooth entrance
 */
export function ChartSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-slideUp">
      {/* Chart title */}
      <div className="flex items-center justify-between mb-6">
        <Skeleton className="h-6 w-40 rounded-lg" variant="shimmer" />
        <Skeleton className="h-5 w-24 rounded-lg" variant="shimmer" delay={50} />
      </div>
      
      {/* Chart bars with staggered animation */}
      <div className="h-64 flex items-end justify-between gap-3">
        {Array.from({ length: 7 }).map((_, i) => {
          const height = Math.random() * 60 + 40;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <Skeleton
                className="w-full rounded-t-lg animate-slideUp"
                style={{ 
                  height: `${height}%`,
                  animationDelay: `${100 + i * 80}ms`
                }}
                variant="wave"
                delay={100 + i * 80}
              />
              <Skeleton className="h-3 w-8 rounded" variant="pulse" delay={150 + i * 80} />
            </div>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-slate-100">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2 animate-slideUp" style={{ animationDelay: `${700 + i * 50}ms` }}>
            <Skeleton className="w-4 h-4 rounded" variant="pulse" delay={700 + i * 50} />
            <Skeleton className="h-3 w-16 rounded" variant="shimmer" delay={750 + i * 50} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE LAYOUT COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Page Header Skeleton - Apple-inspired page header
 * Smooth entrance with shimmer effect
 */
export function PageHeaderSkeleton() {
  return (
    <div className="mb-8 animate-slideUp">
      <Skeleton className="h-9 w-56 rounded-xl mb-3" variant="shimmer" />
      <Skeleton className="h-5 w-96 max-w-full rounded-lg" variant="shimmer" delay={50} />
    </div>
  );
}

/**
 * Search Bar Skeleton - Duolingo-inspired search interface
 * Smooth staggered entrance animation
 */
export function SearchBarSkeleton() {
  return (
    <div className="flex gap-3 mb-6">
      <Skeleton className="flex-1 h-12 rounded-xl animate-slideUp" variant="shimmer" />
      <Skeleton className="w-36 h-12 rounded-xl animate-slideUp" variant="shimmer" delay={50} />
      <Skeleton className="w-12 h-12 rounded-xl animate-slideUp" variant="wave" delay={100} />
    </div>
  );
}

/**
 * Incident List Skeleton - Smooth incident list loading
 * Staggered card entrance with shimmer
 */
export function IncidentListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div 
          key={i}
          className="animate-slideUp"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <BehaviorIncidentSkeleton />
        </div>
      ))}
    </div>
  );
}

/**
 * Stat Card Skeleton - Single stat card with breathing animation
 */
export function StatCardSkeleton() {
  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50/50 rounded-2xl p-6 border border-slate-200 shadow-sm animate-slideUp">
      <Skeleton className="h-10 w-20 rounded-xl mb-3" variant="shimmer" />
      <Skeleton className="h-4 w-32 rounded-lg mb-4" variant="shimmer" delay={50} />
      <div className="space-y-2">
        <Skeleton className="h-2 w-full rounded-full" variant="wave" delay={100} />
        <div className="flex justify-between">
          <Skeleton className="h-3 w-12 rounded" variant="pulse" delay={150} />
          <Skeleton className="h-3 w-12 rounded" variant="pulse" delay={200} />
        </div>
      </div>
    </div>
  );
}
