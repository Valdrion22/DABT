'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'shimmer' | 'pulse';
}

/**
 * Base Skeleton Component - Duolingo-inspired loading state
 * Features smooth shimmer animation and polished appearance
 */
export function Skeleton({ className, variant = 'shimmer' }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-lg overflow-hidden relative',
        variant === 'shimmer' && 'bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer',
        variant === 'pulse' && 'bg-slate-200/80 animate-pulse',
        variant === 'default' && 'bg-slate-200/60',
        className
      )}
    >
      {/* Shimmer overlay for extra polish */}
      {variant === 'shimmer' && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SPECIALIZED SKELETONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Leaderboard Skeleton - Premium leaderboard loading
 * Includes rank badges and score displays
 */
export function LeaderboardSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-white border-2 border-slate-200 shadow-sm hover:shadow-md transition-all"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          {/* Rank badge */}
          <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
          
          {/* Avatar */}
          <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" />
          
          {/* User info */}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-36 rounded-lg" />
            <Skeleton className="h-4 w-24 rounded-lg" />
          </div>
          
          {/* Score */}
          <Skeleton className="w-16 h-10 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

/**
 * Incident List Skeleton - Polished incident list
 * For behavior tracking and incident reports
 */
export function IncidentListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-sm hover:shadow-md transition-all"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          {/* Icon/Avatar */}
          <Skeleton className="w-16 h-16 rounded-xl flex-shrink-0" />
          
          {/* Content */}
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-5 w-48 rounded-lg" />
            <Skeleton className="h-4 w-36 rounded-lg" />
            <Skeleton className="h-4 w-28 rounded-lg" />
          </div>
          
          {/* Action button */}
          <Skeleton className="w-14 h-14 rounded-xl flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * Stat Card Skeleton - Professional stat card loading
 * Single card version with gradient background
 */
export function StatCardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-slate-50 via-white to-slate-50/50 rounded-2xl p-6 border border-slate-200 shadow-sm"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {/* Value */}
          <Skeleton className="h-10 w-20 rounded-xl mb-3" />
          
          {/* Label */}
          <Skeleton className="h-4 w-32 rounded-lg mb-4" />
          
          {/* Progress bar */}
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}
