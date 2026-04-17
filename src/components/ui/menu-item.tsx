/**
 * Menu Item Component
 * Reusable menu item for dropdown menus
 */

import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuItemProps {
  /** Icon component from lucide-react */
  icon: LucideIcon;
  /** Item label text */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** Visual variant */
  variant?: 'default' | 'danger';
  /** Disabled state */
  disabled?: boolean;
  /** Optional custom aria-label (defaults to label) */
  ariaLabel?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Accessible menu item with icon and label
 * Supports default and danger variants
 */
export function MenuItem({ 
  icon: Icon, 
  label, 
  onClick, 
  variant = 'default',
  disabled = false,
  ariaLabel,
  className
}: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
        "focus:outline-none focus:bg-zinc-100",
        variant === 'default' && "text-zinc-700 hover:bg-zinc-50",
        variant === 'danger' && "text-red-600 hover:bg-red-50 focus:bg-red-100",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      role="menuitem"
      tabIndex={0}
      aria-label={ariaLabel || label}
    >
      <Icon className="w-4 h-4" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

/**
 * Menu divider for separating menu sections
 */
export function MenuDivider() {
  return (
    <div 
      className="my-2 border-t border-zinc-100" 
      role="separator"
      aria-hidden="true"
    />
  );
}
