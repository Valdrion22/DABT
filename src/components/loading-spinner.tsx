/**
 * Professional Loading Spinner - Duolingo-inspired
 * Smooth, polished loading indicator for all loading states
 */

import { cn } from '@/lib/utils';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  label?: string;
  variant?: 'default' | 'primary' | 'success' | 'minimal';
}

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3',
  xl: 'w-16 h-16 border-4',
};

const variantClasses = {
  default: 'border-slate-300 border-t-slate-600',
  primary: 'border-purple-200 border-t-purple-600',
  success: 'border-green-200 border-t-green-600',
  minimal: 'border-slate-200 border-t-slate-400',
};

/**
 * Inline loading spinner - Use within components
 */
export function LoadingSpinner({ 
  size = 'md', 
  className,
  label,
  variant = 'primary'
}: LoadingSpinnerProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)} role="status" aria-live="polite">
      <div 
        className={cn(
          'rounded-full animate-spin',
          sizeClasses[size],
          variantClasses[variant]
        )}
        style={{ 
          animationDuration: '0.8s'
        }}
        aria-hidden="true"
      />
      {label && (
        <p className="text-sm font-medium text-slate-600 animate-pulse">
          {label}
        </p>
      )}
      <span className="sr-only">{label || 'Loading'}</span>
    </div>
  );
}

/**
 * Full-screen loading overlay - Use for page-level loading states
 */
export function LoadingScreen({ 
  label = 'Loading...',
  variant = 'primary'
}: { 
  label?: string;
  variant?: 'default' | 'primary' | 'success' | 'minimal';
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="text-center space-y-6">
        {/* Animated logo or icon area */}
        <div className="relative">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center shadow-lg">
            <div 
              className={cn(
                'w-12 h-12 rounded-full animate-spin',
                variantClasses[variant]
              )}
              style={{ 
                borderWidth: '3px',
                animationDuration: '0.8s'
              }}
            />
          </div>
          
          {/* Pulse ring effect */}
          <div className="absolute inset-0 rounded-2xl bg-purple-400/20 animate-ping" style={{ animationDuration: '2s' }} />
        </div>
        
        <div className="space-y-2">
          <p className="text-lg font-semibold text-slate-800">
            {label}
          </p>
          <div className="flex items-center justify-center gap-1">
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Inline loading dots - Minimal loading indicator
 */
export function LoadingDots({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  );
}

/**
 * Button loading state - Use inside buttons
 */
export function ButtonLoader({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" style={{ animationDuration: '0.6s' }} />
      <LoadingDots />
    </div>
  );
}
