/**
 * UI-related constants for consistent sizing and timing
 * 
 * These constants ensure consistency across the application
 * and make it easier to maintain and update UI values.
 */

/**
 * Layout dimensions in pixels
 */
export const LAYOUT = {
  /** Desktop sidebar width (16rem / 256px) */
  SIDEBAR_WIDTH: 256,
  /** Topbar height (4rem / 64px) */
  TOPBAR_HEIGHT: 64,
  /** Mobile navigation drawer widths */
  MOBILE_NAV_WIDTH: {
    /** Mobile devices (18rem / 288px) */
    MOBILE: 288,
    /** Tablet devices (20rem / 320px) */
    TABLET: 320
  },
  /** Maximum content width (120rem / 1920px) */
  MAX_CONTENT_WIDTH: 1920
} as const;

/**
 * Animation duration constants in milliseconds
 */
export const ANIMATION_DURATION = {
  /** Fast animations (200ms) - for micro-interactions */
  FAST: 200,
  /** Normal animations (300ms) - for most transitions */
  NORMAL: 300,
  /** Slow animations (500ms) - for complex transitions */
  SLOW: 500
} as const;

/**
 * Z-index layering system
 * 
 * Ensures consistent stacking order across the application
 */
export const Z_INDEX = {
  /** Base content layer */
  BASE: 0,
  /** Dropdown menus and popovers */
  DROPDOWN: 10,
  /** Sticky headers and footers */
  STICKY: 20,
  /** Fixed elements like sidebars */
  FIXED: 30,
  /** Backdrop overlays */
  BACKDROP: 40,
  /** Modal dialogs and drawers */
  MODAL: 50,
  /** Tooltips and toasts */
  TOOLTIP: 60,
  /** Critical notifications */
  NOTIFICATION: 70
} as const;

/**
 * Scrollbar styling constants
 */
export const SCROLLBAR = {
  /** Thin scrollbar width (6px) */
  WIDTH: 6,
  /** Scrollbar thumb color (neutral-300) */
  THUMB_COLOR: '#d4d4d8',
  /** Scrollbar thumb hover color (neutral-400) */
  THUMB_HOVER_COLOR: '#a1a1aa'
} as const;
