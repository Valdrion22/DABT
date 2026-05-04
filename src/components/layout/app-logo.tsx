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
 * - Brand SVG with soft drop shadow (no solid tile background)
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
  /** Portrait SVG: constrain height; width grows with aspect (~0.79). */
  const sizeClasses = {
    sm: 'h-8 min-w-[2rem]',
    md: 'h-10 min-w-[2.5rem]',
    lg: 'h-12 min-w-[3rem]',
  };

  return (
    <div className={cn('relative', className)}>
      <div
        className={cn('flex items-center justify-center rounded-xl bg-transparent', sizeClasses[size])}
        aria-label="Dabt logo"
      >
        <img
          src="/logo.svg"
          alt=""
          className={cn(size === 'sm' && 'h-full w-auto max-h-[2rem]',
            size === 'md' && 'h-full w-auto max-h-[2.5rem]',
            size === 'lg' && 'h-full w-auto max-h-[3rem]'
          )}
          draggable={false}
          style={{
            filter: 'drop-shadow(0 6px 16px rgba(109, 40, 217, 0.25))',
          }}
        />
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
