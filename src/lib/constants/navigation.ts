/**
 * Navigation Configuration
 * Centralized navigation items for mobile and desktop
 */

import { Home, Users, FileText, Settings, QrCode } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface MobileNavItem {
  id: string;
  icon: LucideIcon;
  label: string;
  href: string;
  ariaLabel: string;
  elevated?: boolean;
  badge?: number;
}

/**
 * Mobile navigation configuration
 * Order determines display order in bottom nav
 */
export const MOBILE_NAV_ITEMS: readonly MobileNavItem[] = [
  {
    id: 'home',
    icon: Home,
    label: 'Home',
    href: '/dashboard',
    ariaLabel: 'Navigate to dashboard home',
  },
  // Scanner removed - attendance is now taken through the period-based system
  {
    id: 'students',
    icon: Users,
    label: 'Students',
    href: '/dashboard/students',
    ariaLabel: 'View student list',
  },
  {
    id: 'reports',
    icon: FileText,
    label: 'Reports',
    href: '/dashboard/reports',
    ariaLabel: 'View reports',
  },
  {
    id: 'settings',
    icon: Settings,
    label: 'Settings',
    href: '/dashboard/settings',
    ariaLabel: 'Open settings',
  },
] as const;
