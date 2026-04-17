/**
 * Application Route Constants
 * Single source of truth for all route paths
 * 
 * Benefits:
 * - Type-safe route references
 * - Easy refactoring (change in one place)
 * - Prevents typos in route strings
 * - Autocomplete support
 */

export const ROUTES = {
  // Public routes
  HOME: '/',
  SIGN_IN: '/sign-in',
  SUPPORT: '/support',
  
  // Protected routes
  DASHBOARD: '/dashboard',
  DASHBOARD_SHOWCASE: '/dashboard/showcase',
  
  // Features
  ATTENDANCE: '/attendance',
  EXIT_MANAGEMENT: '/dashboard/exits',
  HISTORY: '/history',
  SCANNER: '/dashboard/scanner',
  
  // Settings
  SETTINGS: '/settings',
  PROFILE: '/settings/profile',
  
  // Reports
  REPORTS: '/reports',
  REPORTS_ABSENCE: '/reports/absence',
} as const;

export type Route = typeof ROUTES[keyof typeof ROUTES];

/**
 * Check if a route is protected (requires authentication)
 */
export function isProtectedRoute(path: string): boolean {
  const protectedRoutes = [
    ROUTES.DASHBOARD,
    ROUTES.ATTENDANCE,
    ROUTES.EXIT_MANAGEMENT,
    ROUTES.HISTORY,
    ROUTES.SCANNER,
    ROUTES.SETTINGS,
    ROUTES.REPORTS,
  ];
  
  return protectedRoutes.some(route => path.startsWith(route));
}
