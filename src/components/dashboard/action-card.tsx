/**
 * Action card component for quick access buttons
 * Displays an icon and label with hover effects
 */

import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActionCardProps {
  /** Lucide icon component to display */
  icon: LucideIcon;
  /** Label text displayed below icon */
  label: string;
  /** Click handler for the action */
  onClick?: () => void;
  /** Optional ARIA label for accessibility */
  ariaLabel?: string;
  /** Optional CSS classes */
  className?: string;
  /** Optional test ID */
  testId?: string;
}

/**
 * Quick action card button with icon and label
 * Memoized to prevent unnecessary re-renders
 */
export const ActionCard = memo(function ActionCard({
  icon: Icon,
  label,
  onClick,
  ariaLabel,
  className,
  testId,
}: ActionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || `${label} action`}
      data-testid={testId}
      className={cn(
        'flex flex-col items-center justify-center gap-3 p-6',
        'bg-card rounded-[var(--radius-lg)] border border-border shadow-[var(--shadow-sm)]',
        'hover:border-primary/25 hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5',
        'transition-[transform,box-shadow,border-color] duration-200 group',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
        className
      )}
    >
      <div className="p-3 rounded-xl bg-muted group-hover:bg-accent transition-colors">
        <Icon
          className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors"
          aria-hidden="true"
        />
      </div>
      <span className="text-sm font-semibold text-foreground/80">{label}</span>
    </button>
  );
});
