'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import { NavItem } from './nav-item';
import type { NavigationSection } from '@/lib/config/navigation.config';

/**
 * Props for the NavSection component
 * @property section - Navigation section with title and items array
 * @property currentPath - Current route path for active state detection
 * @property onItemClick - Optional callback when a navigation item is clicked (used for mobile menu close)
 * @property className - Optional custom CSS classes to merge with defaults
 */
interface NavSectionProps {
  section: NavigationSection;
  currentPath: string;
  onItemClick?: () => void;
  className?: string;
}

/**
 * Reusable navigation section component that renders a group of navigation items
 * Features:
 * - Section title rendering
 * - Maps items to NavItem components
 * - Active state detection using exact path matching
 * - Passes click handler to children (for mobile menu close)
 * - Custom className support with cn() utility
 * - React.memo optimization to prevent unnecessary re-renders
 *
 * @example
 * ```tsx
 * <NavSection
 *   section={navigationConfig.sections[0]}
 *   currentPath={pathname}
 *   onItemClick={() => setMobileMenuOpen(false)}
 * />
 * ```
 */
export const NavSection = memo(function NavSection({
  section,
  currentPath,
  onItemClick,
  className,
}: NavSectionProps) {
  // Handle empty items array gracefully
  // This prevents rendering empty sections and logs a warning for debugging
  if (!section.items || section.items.length === 0) {
    console.warn(
      `[NavSection] Section "${section.id}" has no items. This section will not be rendered.`
    );
    return null;
  }

  return (
    <section
      className={cn('space-y-1', className)}
      data-testid={`nav-section-${section.id}`}
    >
      <h3 className="px-4 mb-2 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
        {section.title}
      </h3>
      <nav className="space-y-1">
        {section.items.map((item) => {
          const isActive = currentPath === item.href;

          return (
            <NavItem
              key={item.href}
              item={item}
              isActive={isActive}
              onClick={onItemClick}
            />
          );
        })}
      </nav>
    </section>
  );
});
