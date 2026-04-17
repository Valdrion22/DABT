/**
 * Sidebar Navigation Item Component
 * Reusable navigation item for both collapsed and expanded sidebar states
 */

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarNavItemProps {
  /** Navigation item data */
  item: {
    href: string;
    label: string;
    ariaLabel?: string;
    icon: LucideIcon;
  };
  /** Whether this item is currently active */
  isActive: boolean;
  /** Display variant: icon-only or full with label */
  variant: 'icon' | 'full';
}

/**
 * Navigation item component with support for icon-only and full display modes
 * Handles active state styling and accessibility attributes
 */
export function SidebarNavItem({ item, isActive, variant }: SidebarNavItemProps) {
  const Icon = item.icon;
  const isIconOnly = variant === 'icon';

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center rounded-xl transition-all group",
        "hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2",
        isIconOnly && "justify-center w-full h-12",
        !isIconOnly && "gap-3 px-3 py-2.5 rounded-lg",
        isActive && "bg-purple-600 text-white font-medium shadow-lg shadow-purple-500/20",
        !isActive && isIconOnly && "text-zinc-500",
        !isActive && !isIconOnly && "text-zinc-700"
      )}
      aria-label={item.ariaLabel || item.label}
      aria-current={isActive ? 'page' : undefined}
      title={isIconOnly ? item.label : undefined}
    >
      <Icon 
        className={cn(
          "transition-colors",
          isIconOnly ? "w-5 h-5" : "w-5 h-5 shrink-0",
          isActive && "text-white",
          !isActive && "text-zinc-500 group-hover:text-zinc-700"
        )}
        aria-hidden="true"
      />
      {!isIconOnly && (
        <span className="text-sm font-medium">{item.label}</span>
      )}
    </Link>
  );
}
