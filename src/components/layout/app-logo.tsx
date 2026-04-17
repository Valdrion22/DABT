import { cn } from '@/lib/utils';

interface AppLogoProps {
  /** Size variant for the logo */
  size?: 'sm' | 'md' | 'lg';
  /** Whether to show the online status indicator */
  showStatus?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Reusable application logo component with online status indicator
 * 
 * Features:
 * - Three size variants (sm, md, lg)
 * - Optional online status indicator
 * - Consistent gradient and shadow styling
 * - RTL-aware status positioning
 * 
 * @example
 * ```tsx
 * <AppLogo size="md" showStatus={true} />
 * ```
 */
export function AppLogo({ 
  size = 'md', 
  showStatus = true, 
  className 
}: AppLogoProps) {
  // Size mappings for responsive logo dimensions
  const sizeClasses = {
    sm: 'w-8 h-8 text-base',
    md: 'w-10 h-10 text-lg',
    lg: 'w-12 h-12 text-xl'
  };

  return (
    <div className={cn('relative', className)}>
      {/* Logo container with gradient background */}
      <div 
        className={cn(
          'rounded-xl bg-gradient-to-br from-purple-500 to-purple-600',
          'flex items-center justify-center text-white font-bold',
          'shadow-lg shadow-purple-500/30 ring-2 ring-purple-100',
          sizeClasses[size]
        )}
        aria-label="Dabt logo"
      >
        D
      </div>
      
      {/* Online status indicator - RTL-aware positioning */}
      {showStatus && (
        <div 
          className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" 
          aria-label="Online status"
          role="status"
        />
      )}
    </div>
  );
}
