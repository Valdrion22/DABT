import React from 'react';
import Link from 'next/link';
import { NavigationItem } from '@/lib/config/navigation.config';
import { cn } from '@/lib/utils';

/**
 * Props for the NavItem component
 * @property item - Navigation item configuration from navigation.config
 * @property isActive - Whether this navigation item is currently active
 * @property onClick - Optional click handler (called before navigation)
 * @property className - Optional additional CSS classes to merge with defaults
 */
export interface NavItemProps {
  readonly item: NavigationItem;
  readonly isActive: boolean;
  readonly onClick?: () => void;
  readonly className?: string;
}

/**
 * NavItem - Reusable navigation link component
 * 
 * Renders a single navigation item with icon, label, and proper accessibility attributes.
 * Used by both Sidebar and MobileNav components for consistent navigation UI.
 * 
 * FEATURES:
 * - Icon + label layout with consistent spacing
 * - Active state styling with visual feedback
 * - Full keyboard navigation support (via Next.js Link)
 * - ARIA attributes for screen readers
 * - RTL support with logical properties
 * - Performance optimized with React.memo
 * - Optional click handler for analytics/side effects
 * 
 * ACCESSIBILITY:
 * - Uses semantic <a> element (via Next.js Link)
 * - aria-label for screen reader context
 * - aria-current="page" when active
 * - Keyboard navigable (tab, enter, space)
 * - Focus visible styles
 * 
 * STYLING:
 * - Active state: Purple background with white text
 * - Inactive state: Transparent with zinc text
 * - Hover state: Light zinc background
 * - Focus state: Ring outline for keyboard users
 * - RTL compatible: Uses logical properties (ps/pe vs pl/pr)
 * 
 * @example
 * <NavItem
 *   item={dashboardItem}
 *   isActive={pathname === '/dashboard'}
 *   onClick={() => trackNavigation('dashboard')}
 * />
 * 
 * @example
 * // With custom styling
 * <NavItem
 *   item={settingsItem}
 *   isActive={false}
 *   className="my-2"
 * />
 */
function NavItemComponent({ item, isActive, onClick, className }: NavItemProps) {
  // Destructure item properties for cleaner JSX
  const Icon = item.icon;
  const ariaLabel = item.ariaLabel || item.label;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={isActive ? 'page' : undefined}
      data-testid={`nav-item-${item.href}`}
      className={cn(
        // Base styles
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
        // Typography
        'text-sm font-medium',
        // Active state - Beautiful gradient
        isActive && 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/30',
        // Inactive state
        !isActive && 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
        // Focus state (keyboard navigation)
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus-visible:ring-offset-2',
        // RTL support: Use logical properties
        'ps-3 pe-3',
        // Custom classes
        className
      )}
    >
      {/* Icon with consistent sizing */}
      <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
      
      {/* Label */}
      <span className="flex-1">{item.label}</span>
    </Link>
  );
}

/**
 * Memoized NavItem component for performance optimization
 * 
 * PERFORMANCE:
 * - Prevents re-renders when props haven't changed
 * - Uses shallow comparison for props
 * - Particularly important in navigation with many items
 * 
 * WHEN IT RE-RENDERS:
 * - item reference changes (should be stable from config)
 * - isActive changes (route navigation)
 * - onClick reference changes (use useCallback in parent)
 * - className changes
 * 
 * OPTIMIZATION TIP:
 * Wrap onClick handlers in useCallback to prevent unnecessary re-renders:
 * 
 * @example
 * const handleClick = useCallback(() => {
 *   trackNavigation('dashboard');
 * }, []);
 * 
 * <NavItem item={item} isActive={isActive} onClick={handleClick} />
 */
export const NavItem = React.memo(NavItemComponent);

// Display name for React DevTools
NavItem.displayName = 'NavItem';
