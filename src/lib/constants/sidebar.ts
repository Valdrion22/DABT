/**
 * Sidebar configuration constants
 * Centralized values for sidebar dimensions, animations, and behavior
 */

/**
 * Sidebar dimension and styling constants
 */
export const SIDEBAR_CONFIG = {
  /** Width of collapsed (icon-only) sidebar in pixels */
  collapsedWidth: 72,
  
  /** Width of expanded (full) sidebar in pixels */
  expandedWidth: 280,
  
  /** Animation duration in milliseconds */
  animationDuration: 300,
  
  /** Z-index values for layering */
  zIndex: {
    collapsed: 40,
    expanded: 50,
  },
  
  /** Breakpoint for showing sidebar (Tailwind 'lg' breakpoint) */
  breakpoint: 'lg',
} as const;

/**
 * Default usage data for development/testing
 * TODO: Replace with actual API data in production
 */
export const DEFAULT_USAGE_DATA = {
  current: 225948,
  limit: 500000,
  period: 'Monthly Limit',
} as const;

/**
 * Default user data for development/testing
 * TODO: Replace with actual user context in production
 */
export const DEFAULT_USER_DATA = {
  name: 'محمد أحمد',
  role: 'Teacher',
  avatarUrl: undefined,
  isOnline: true,
} as const;
