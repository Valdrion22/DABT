/**
 * Responsive breakpoint constants
 * 
 * These values match Tailwind CSS default breakpoints
 * and should be used for consistent responsive behavior
 * across the application.
 * 
 * @example
 * ```tsx
 * if (window.innerWidth >= BREAKPOINTS.LG) {
 *   // Desktop behavior
 * }
 * ```
 */
export const BREAKPOINTS = {
  /** Small devices (landscape phones, 640px and up) */
  SM: 640,
  /** Medium devices (tablets, 768px and up) */
  MD: 768,
  /** Large devices (desktops, 1024px and up) */
  LG: 1024,
  /** Extra large devices (large desktops, 1280px and up) */
  XL: 1280,
  /** 2X large devices (larger desktops, 1536px and up) */
  '2XL': 1536
} as const;

/**
 * Type helper for breakpoint keys
 */
export type Breakpoint = keyof typeof BREAKPOINTS;
