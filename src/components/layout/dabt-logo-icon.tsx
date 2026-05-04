import { cn } from '@/lib/utils';

/**
 * Compact Dabt mark for nav chrome (same asset as `/logo.svg`).
 */
interface DabtLogoIconProps {
  className?: string;
  /** Logo width in px; height follows artwork aspect ratio. */
  size?: number;
}

export function DabtLogoIcon({ className, size = 22 }: DabtLogoIconProps) {
  const h = Math.round(size * (965 / 758));
  return (
    <img
      src="/logo.svg"
      alt=""
      width={size}
      height={h}
      decoding="async"
      draggable={false}
      className={cn('block max-h-full w-auto shrink-0 object-contain opacity-95', className)}
      style={{ filter: 'drop-shadow(0 2px 6px rgba(109, 40, 217, 0.18))' }}
      aria-hidden
    />
  );
}
