/**
 * Loading Spinner Component
 * Reusable loading indicator with customizable size and color
 */

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Optional className */
  className?: string;
  /** Optional label for screen readers */
  label?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-3',
} as const;

/**
 * Loading spinner with accessibility support
 * 
 * @example
 * ```tsx
 * <LoadingSpinner size="lg" label="Loading dashboard..." />
 * ```
 */
export function LoadingSpinner({ 
  size = 'md', 
  className,
  label = 'Loading...'
}: LoadingSpinnerProps) {
  return (
    <div className="flex items-center justify-center" role="status" aria-live="polite">
      <div
        className={cn(
          'animate-spin rounded-full border-purple-600 border-t-transparent',
          sizeClasses[size],
          className
        )}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

/**
 * Full-screen loading spinner
 * Use for page-level loading states
 */
export function LoadingScreen({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="text-center">
        <LoadingSpinner size="lg" label={label} />
        <p className="mt-4 text-sm text-zinc-600">{label}</p>
      </div>
    </div>
  );
}
