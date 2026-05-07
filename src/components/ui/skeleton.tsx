'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  shimmer?: boolean;
  delay?: number;
  variant?: 'default' | 'card' | 'text' | 'circle' | 'button' | 'pulse' | 'shimmer' | 'wave';
}

export function Skeleton({ 
  className, 
  shimmer = true,
  delay = 0,
  variant = 'default'
}: SkeletonProps) {
  const baseClasses = 'bg-gray-200 animate-pulse';
  
  const variantClasses = {
    default: 'rounded-md',
    card: 'rounded-2xl',
    text: 'rounded h-4',
    circle: 'rounded-full',
    button: 'rounded-xl h-12',
    pulse: 'rounded-md',
    shimmer: 'rounded-md',
    wave: 'rounded-md',
  };

  return (
    <div className={cn(baseClasses, variantClasses[variant], className)}>
      {shimmer && (
        <motion.div
          className="h-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
            delay,
          }}
        />
      )}
    </div>
  );
}

interface SkeletonListProps {
  count?: number;
  className?: string;
  itemClassName?: string;
  variant?: 'default' | 'card' | 'text' | 'circle' | 'button' | 'pulse' | 'shimmer' | 'wave';
}

export function SkeletonList({ 
  count = 6, 
  className,
  itemClassName,
  variant = 'card'
}: SkeletonListProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton 
          key={i} 
          variant={variant}
          className={itemClassName}
        />
      ))}
    </div>
  );
}

interface SkeletonGridProps {
  count?: number;
  columns?: number;
  className?: string;
  itemClassName?: string;
}

export function SkeletonGrid({ 
  count = 8, 
  columns = 4,
  className,
  itemClassName = 'h-32'
}: SkeletonGridProps) {
  return (
    <div className={cn(
      'grid gap-3',
      columns === 2 && 'grid-cols-2',
      columns === 3 && 'grid-cols-3',
      columns === 4 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
      className
    )}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton 
          key={i} 
          variant="card"
          className={itemClassName}
        />
      ))}
    </div>
  );
}

interface SkeletonStudentCardProps {
  className?: string;
}

export function SkeletonStudentCard({ className }: SkeletonStudentCardProps) {
  return (
    <div className={cn('bg-white rounded-2xl p-4 shadow-[0_4px_0_0_#E5E5E5]', className)}>
      <div className="flex flex-col items-center">
        <Skeleton variant="circle" className="w-16 h-16 mb-3" />
        <Skeleton variant="text" className="w-24 mb-2" />
        <Skeleton variant="text" className="w-16 h-3" />
      </div>
    </div>
  );
}

export function DashboardHeroSkeleton() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <Skeleton className="mb-4 h-8 w-64" />
      <Skeleton className="mb-2 h-4 w-96 max-w-full" />
      <Skeleton className="h-4 w-72 max-w-full" />
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return <SkeletonGrid count={count} columns={4} itemClassName="h-28" />;
}

export function KPICardSkeleton() {
  return <Skeleton variant="card" className="h-28" />;
}

export function ChartSkeleton() {
  return <Skeleton variant="card" className="h-80" />;
}

export function LeaderboardSkeleton() {
  return <SkeletonList count={5} itemClassName="h-16" />;
}

export function QuickActionsSkeleton() {
  return <SkeletonGrid count={4} columns={4} itemClassName="h-24" />;
}

export function BehaviorIncidentSkeleton() {
  return <SkeletonList count={4} itemClassName="h-20" />;
}

export function ExitRequestSkeleton() {
  return <SkeletonList count={4} itemClassName="h-24" />;
}

export function StudentCardSkeleton() {
  return <SkeletonStudentCard />;
}
