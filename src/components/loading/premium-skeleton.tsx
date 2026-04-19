/**
 * Premium Skeleton System
 * 
 * World-class loading states inspired by Apple, Notion, and Figma
 * Features:
 * - Organic, natural animations
 * - Content-aware shapes
 * - Sophisticated color system
 * - Mathematical precision in timing
 * - Micro-interactions and polish
 * 
 * @version 3.0.0 - Premium Edition
 */

'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

// ═══════════════════════════════════════════════════════════════════════════
// CORE SKELETON COMPONENT - Premium Edition
// ═══════════════════════════════════════════════════════════════════════════

interface PremiumSkeletonProps {
  className?: string;
  variant?: 'shimmer' | 'pulse' | 'wave' | 'glow';
  delay?: number;
  duration?: number;
  shape?: 'rectangle' | 'circle' | 'pill' | 'rounded';
  intensity?: 'subtle' | 'normal' | 'strong';
}

export function PremiumSkeleton({
  className,
  variant = 'shimmer',
  delay = 0,
  duration = 2,
  shape = 'rounded',
  intensity = 'normal',
}: PremiumSkeletonProps) {
  const shapeClasses = {
    rectangle: 'rounded-none',
    circle: 'rounded-full',
    pill: 'rounded-full',
    rounded: 'rounded-lg',
  };

  const intensityClasses = {
    subtle: 'opacity-40',
    normal: 'opacity-60',
    strong: 'opacity-80',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.4,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1], // Apple's spring curve
      }}
      className={cn(
        'relative overflow-hidden bg-gradient-to-r from-slate-100/80 via-slate-50/60 to-slate-100/80',
        shapeClasses[shape],
        intensityClasses[intensity],
        className
      )}
    >
      {/* Shimmer Effect - Apple-style */}
      {variant === 'shimmer' && (
        <motion.div
          className="absolute inset-0 -translate-x-full"
          animate={{
            translateX: ['100%', '100%'],
          }}
          transition={{
            duration,
            delay: delay / 1000,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </motion.div>
      )}

      {/* Pulse Effect - Organic breathing */}
      {variant === 'pulse' && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-slate-200/40 to-slate-100/40"
          animate={{
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration,
            delay: delay / 1000,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Wave Effect - Progressive reveal */}
      {variant === 'wave' && (
        <motion.div
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-slate-200/50 to-transparent"
          animate={{
            translateX: ['-100%', '200%'],
          }}
          transition={{
            duration: duration * 1.5,
            delay: delay / 1000,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}

      {/* Glow Effect - Premium highlight */}
      {variant === 'glow' && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-purple-100/30 via-blue-100/30 to-purple-100/30"
          animate={{
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.02, 1],
          }}
          transition={{
            duration,
            delay: delay / 1000,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CONTENT-AWARE SKELETON COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Avatar Skeleton - Matches user avatar dimensions
 */
export function AvatarSkeleton({
  size = 'md',
  delay = 0,
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  delay?: number;
}) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
  };

  return (
    <PremiumSkeleton
      className={sizeClasses[size]}
      variant="pulse"
      shape="circle"
      delay={delay}
      duration={1.8}
    />
  );
}

/**
 * Text Skeleton - Matches text line dimensions
 */
export function TextSkeleton({
  width = 'full',
  lines = 1,
  delay = 0,
}: {
  width?: 'full' | '3/4' | '1/2' | '1/3' | '1/4';
  lines?: number;
  delay?: number;
}) {
  const widthClasses = {
    full: 'w-full',
    '3/4': 'w-3/4',
    '1/2': 'w-1/2',
    '1/3': 'w-1/3',
    '1/4': 'w-1/4',
  };

  if (lines === 1) {
    return (
      <PremiumSkeleton
        className={cn('h-4', widthClasses[width])}
        variant="shimmer"
        delay={delay}
        duration={2.2}
      />
    );
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <PremiumSkeleton
          key={i}
          className={cn(
            'h-4',
            i === lines - 1 ? widthClasses[width] : 'w-full'
          )}
          variant="shimmer"
          delay={delay + i * 50}
          duration={2.2}
        />
      ))}
    </div>
  );
}

/**
 * Button Skeleton - Matches button dimensions
 */
export function ButtonSkeleton({
  size = 'md',
  variant = 'primary',
  delay = 0,
}: {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'ghost';
  delay?: number;
}) {
  const sizeClasses = {
    sm: 'h-9 w-24',
    md: 'h-11 w-32',
    lg: 'h-14 w-40',
  };

  const variantClasses = {
    primary: 'bg-gradient-to-r from-purple-100 to-indigo-100',
    secondary: 'bg-gradient-to-r from-slate-100 to-slate-50',
    ghost: 'bg-slate-50',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.3,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        'rounded-xl',
        sizeClasses[size],
        variantClasses[variant]
      )}
    >
      <PremiumSkeleton
        className="w-full h-full"
        variant="glow"
        delay={delay}
        duration={2}
        intensity="subtle"
      />
    </motion.div>
  );
}

/**
 * Card Skeleton - Premium card loading state
 */
export function CardSkeleton({
  variant = 'default',
  delay = 0,
}: {
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
  delay?: number;
}) {
  const variantClasses = {
    default: 'bg-white border border-slate-200 shadow-sm',
    elevated: 'bg-white shadow-lg shadow-slate-200/50',
    outlined: 'bg-white border-2 border-slate-200',
    glass: 'bg-white/80 backdrop-blur-xl border border-white/60',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        'rounded-2xl p-6 space-y-4',
        variantClasses[variant]
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <AvatarSkeleton size="md" delay={delay + 50} />
        <div className="flex-1 space-y-2">
          <TextSkeleton width="1/2" delay={delay + 100} />
          <TextSkeleton width="1/3" delay={delay + 150} />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-2">
        <TextSkeleton width="full" delay={delay + 200} />
        <TextSkeleton width="3/4" delay={delay + 250} />
      </div>

      {/* Footer */}
      <div className="flex gap-2 pt-4 border-t border-slate-100">
        <ButtonSkeleton size="sm" variant="secondary" delay={delay + 300} />
        <ButtonSkeleton size="sm" variant="ghost" delay={delay + 350} />
      </div>
    </motion.div>
  );
}

/**
 * Stat Card Skeleton - Premium metric display
 */
export function StatCardSkeleton({
  variant = 'default',
  delay = 0,
}: {
  variant?: 'default' | 'gradient' | 'minimal';
  delay?: number;
}) {
  const variantClasses = {
    default: 'bg-white border border-slate-200',
    gradient: 'bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100',
    minimal: 'bg-slate-50',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.4,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        'rounded-2xl p-6 space-y-4',
        variantClasses[variant]
      )}
    >
      {/* Icon */}
      <div className="flex items-center justify-between">
        <PremiumSkeleton
          className="w-12 h-12 rounded-xl"
          variant="pulse"
          delay={delay}
          duration={1.8}
        />
        <PremiumSkeleton
          className="w-8 h-8 rounded-lg"
          variant="glow"
          delay={delay + 50}
          duration={2}
        />
      </div>

      {/* Value */}
      <PremiumSkeleton
        className="h-10 w-24 rounded-lg"
        variant="shimmer"
        delay={delay + 100}
        duration={2.2}
      />

      {/* Label */}
      <TextSkeleton width="1/2" delay={delay + 150} />

      {/* Progress */}
      <div className="space-y-2">
        <PremiumSkeleton
          className="h-2 w-full rounded-full"
          variant="wave"
          delay={delay + 200}
          duration={2.5}
        />
        <div className="flex justify-between">
          <PremiumSkeleton
            className="h-3 w-12 rounded"
            variant="pulse"
            delay={delay + 250}
            duration={1.8}
          />
          <PremiumSkeleton
            className="h-3 w-12 rounded"
            variant="pulse"
            delay={delay + 300}
            duration={1.8}
          />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * List Item Skeleton - Premium list entry
 */
export function ListItemSkeleton({
  variant = 'default',
  delay = 0,
}: {
  variant?: 'default' | 'compact' | 'detailed';
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.4,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex items-center gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:shadow-md transition-shadow"
    >
      <AvatarSkeleton size={variant === 'compact' ? 'sm' : 'md'} delay={delay} />
      
      <div className="flex-1 space-y-2">
        <TextSkeleton width="1/2" delay={delay + 50} />
        {variant !== 'compact' && (
          <TextSkeleton width="1/3" delay={delay + 100} />
        )}
        {variant === 'detailed' && (
          <TextSkeleton width="3/4" delay={delay + 150} />
        )}
      </div>

      {variant !== 'compact' && (
        <ButtonSkeleton size="sm" variant="ghost" delay={delay + 200} />
      )}
    </motion.div>
  );
}

/**
 * Table Row Skeleton - Premium table entry
 */
export function TableRowSkeleton({
  columns = 4,
  delay = 0,
}: {
  columns?: number;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.3,
        delay: delay / 1000,
        ease: 'easeOut',
      }}
      className="grid gap-6 items-center p-4 border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
      style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
    >
      {Array.from({ length: columns }).map((_, i) => (
        <TextSkeleton
          key={i}
          width={i === 0 ? '3/4' : 'full'}
          delay={delay + i * 30}
        />
      ))}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LAYOUT SKELETON COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Page Header Skeleton - Premium page header
 */
export function PageHeaderSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="mb-8 space-y-3"
    >
      <PremiumSkeleton
        className="h-9 w-64 rounded-xl"
        variant="shimmer"
        delay={delay}
        duration={2.2}
      />
      <PremiumSkeleton
        className="h-5 w-96 max-w-full rounded-lg"
        variant="shimmer"
        delay={delay + 50}
        duration={2.2}
        intensity="subtle"
      />
    </motion.div>
  );
}

/**
 * Search Bar Skeleton - Premium search interface
 */
export function SearchBarSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.4,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex gap-3 mb-6"
    >
      <PremiumSkeleton
        className="flex-1 h-12 rounded-xl"
        variant="shimmer"
        delay={delay}
        duration={2.2}
      />
      <ButtonSkeleton size="md" variant="secondary" delay={delay + 50} />
      <PremiumSkeleton
        className="w-12 h-12 rounded-xl"
        variant="pulse"
        delay={delay + 100}
        duration={1.8}
      />
    </motion.div>
  );
}

/**
 * Grid Skeleton - Premium grid layout
 */
export function GridSkeleton({
  columns = 3,
  rows = 3,
  gap = 4,
  delay = 0,
  CardComponent = CardSkeleton,
}: {
  columns?: number;
  rows?: number;
  gap?: number;
  delay?: number;
  CardComponent?: React.ComponentType<{ delay: number }>;
}) {
  const items = columns * rows;

  return (
    <div
      className={cn('grid', `gap-${gap}`)}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: items }).map((_, i) => (
        <CardComponent key={i} delay={delay + i * 60} />
      ))}
    </div>
  );
}

/**
 * Hero Skeleton - Premium hero section
 */
export function HeroSkeleton({
  variant = 'gradient',
  delay = 0,
}: {
  variant?: 'gradient' | 'minimal';
  delay?: number;
}) {
  const bgClasses = {
    gradient: 'bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600',
    minimal: 'bg-slate-900',
  };

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.6,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        'relative overflow-hidden rounded-[32px] shadow-2xl',
        bgClasses[variant]
      )}
    >
      {/* Ambient background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      <div className="relative z-10 p-8 md:p-12 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <PremiumSkeleton
            className="w-14 h-14 rounded-2xl bg-white/20"
            variant="pulse"
            delay={delay}
            duration={1.8}
          />
          <div className="space-y-2">
            <PremiumSkeleton
              className="h-4 w-32 rounded-lg bg-white/20"
              variant="shimmer"
              delay={delay + 50}
              duration={2.2}
            />
            <PremiumSkeleton
              className="h-10 w-64 rounded-lg bg-white/30"
              variant="shimmer"
              delay={delay + 100}
              duration={2.2}
            />
          </div>
        </div>

        {/* Subtitle */}
        <PremiumSkeleton
          className="h-6 w-96 max-w-full rounded-lg bg-white/20"
          variant="shimmer"
          delay={delay + 150}
          duration={2.2}
          intensity="subtle"
        />

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: (delay + 200 + i * 50) / 1000,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
            >
              <PremiumSkeleton
                className="h-3 w-16 rounded bg-white/20 mb-2"
                variant="shimmer"
                delay={delay + 200 + i * 50}
                duration={2.2}
              />
              <PremiumSkeleton
                className="h-8 w-12 rounded-lg bg-white/30 mb-1"
                variant="wave"
                delay={delay + 250 + i * 50}
                duration={2.5}
              />
              <PremiumSkeleton
                className="h-3 w-20 rounded bg-white/15"
                variant="shimmer"
                delay={delay + 300 + i * 50}
                duration={2.2}
                intensity="subtle"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

export default PremiumSkeleton;
