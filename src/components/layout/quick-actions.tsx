import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QuickAction {
  /** Unique identifier for the action */
  id: string;
  /** Display label for the action */
  label: string;
  /** Icon component to display */
  icon: React.ComponentType<{ className?: string }>;
  /** Click handler for the action */
  onClick: () => void;
  /** Visual variant (default or danger for destructive actions) */
  variant?: 'default' | 'danger';
}

interface QuickActionsProps {
  /** Array of quick action items */
  actions: QuickAction[];
  /** Additional CSS classes */
  className?: string;
}

/**
 * Reusable quick actions menu component
 * 
 * Features:
 * - Displays a list of action buttons with icons
 * - Supports default and danger variants
 * - Consistent hover effects and transitions
 * - Accessible button labels
 * - Chevron indicators for navigation
 * 
 * @example
 * ```tsx
 * <QuickActions 
 *   actions={[
 *     { id: 'settings', label: 'Settings', icon: Settings, onClick: () => {} },
 *     { id: 'logout', label: 'Logout', icon: LogOut, onClick: () => {}, variant: 'danger' }
 *   ]}
 * />
 * ```
 */
export function QuickActions({ actions, className }: QuickActionsProps) {
  return (
    <div className={cn('space-y-2', className)} role="menu">
      {actions.map((action) => {
        const Icon = action.icon;
        const isDanger = action.variant === 'danger';
        
        return (
          <Button
            key={action.id}
            variant="ghost"
            size="sm"
            onClick={action.onClick}
            className={cn(
              'w-full justify-between rounded-xl',
              'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-2',
              isDanger 
                ? 'text-zinc-600 hover:text-red-600 hover:bg-red-50'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
            )}
            role="menuitem"
            aria-label={action.label}
          >
            <span className="flex items-center gap-2">
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="text-sm">{action.label}</span>
            </span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        );
      })}
    </div>
  );
}
