/**
 * Design Tokens
 *
 * Centralized design tokens for consistent styling across the application.
 * Reference these instead of hardcoding spacing, color, or radius values.
 */

/**
 * Shadow System
 * Consistent shadow patterns for cards, buttons, and elevated elements
 */
export const SHADOWS = {
  // Card shadows with bottom offset
  card: 'shadow-[0_4px_0_0_#E5E5E5]',
  cardHover: 'shadow-[0_6px_0_0_#E5E5E5]',
  cardActive: 'shadow-[0_2px_0_0_#E5E5E5]',
  
  // Button shadows with colored offsets
  buttonPurple: 'shadow-[0_6px_0_0_#7E22CE]',
  buttonPurpleHover: 'shadow-[0_8px_0_0_#7E22CE]',
  buttonPurpleActive: 'shadow-[0_3px_0_0_#7E22CE]',
  
  buttonOrange: 'shadow-[0_6px_0_0_#EA580C]',
  buttonOrangeHover: 'shadow-[0_8px_0_0_#EA580C]',
  buttonOrangeActive: 'shadow-[0_3px_0_0_#EA580C]',
  
  buttonEmerald: 'shadow-[0_6px_0_0_#059669]',
  buttonEmeraldHover: 'shadow-[0_8px_0_0_#059669]',
  buttonEmeraldActive: 'shadow-[0_3px_0_0_#059669]',
  
  buttonGreen: 'shadow-[0_6px_0_0_#16A34A]',
  buttonGreenHover: 'shadow-[0_8px_0_0_#16A34A]',
  buttonGreenActive: 'shadow-[0_3px_0_0_#16A34A]',
  
  buttonGray: 'shadow-[0_4px_0_0_#D1D5DB]',
  
  // Hero/feature shadows
  hero: 'shadow-2xl shadow-purple-500/20',
  heroOrange: 'shadow-2xl shadow-orange-500/20',
  heroEmerald: 'shadow-2xl shadow-emerald-500/20',
} as const;

/**
 * Gradient System
 * Consistent gradient patterns for backgrounds and accents
 */
export const GRADIENTS = {
  // Primary gradients
  purple: 'bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600',
  purpleAlt: 'bg-gradient-to-r from-purple-500 to-purple-600',
  purpleButton: 'bg-gradient-to-r from-purple-500 to-purple-600',
  
  orange: 'bg-gradient-to-br from-orange-500 to-orange-600',
  orangeButton: 'bg-gradient-to-r from-orange-500 to-orange-600',
  
  emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
  emeraldButton: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
  
  green: 'bg-gradient-to-br from-green-500 to-green-600',
  greenButton: 'bg-gradient-to-r from-green-500 to-green-600',
  
  // Subtle background gradients
  purpleSubtle: 'bg-gradient-to-br from-purple-50 to-purple-100/50',
  orangeSubtle: 'bg-gradient-to-br from-orange-50 to-orange-100/50',
  emeraldSubtle: 'bg-gradient-to-br from-emerald-50 to-emerald-100/50',
  
  // Page backgrounds
  pagePurple: 'bg-gradient-to-b from-purple-50 to-white',
  pageOrange: 'bg-gradient-to-b from-orange-50 to-white',
  pageEmerald: 'bg-gradient-to-b from-emerald-50 to-white',
} as const;

/**
 * Border Radius System
 * Consistent rounding for different element types
 */
export const BORDER_RADIUS = {
  // Standard sizes
  sm: 'rounded-lg',      // 8px
  md: 'rounded-xl',      // 12px
  lg: 'rounded-2xl',     // 16px
  xl: 'rounded-3xl',     // 24px
  
  // Specific use cases
  card: 'rounded-2xl',        // 16px - Standard card
  button: 'rounded-xl',       // 12px - Buttons
  input: 'rounded-xl',        // 12px - Input fields
  hero: 'rounded-[32px]',     // 32px - Hero elements
  avatar: 'rounded-xl',       // 12px - Avatar containers
  avatarCircle: 'rounded-full', // Full circle avatars
} as const;

/**
 * Spacing System
 * Consistent spacing for padding, margins, and gaps
 */
export const SPACING = {
  // Padding
  cardPadding: 'p-6',
  cardPaddingLg: 'p-8',
  buttonPadding: 'px-6 py-4',
  inputPadding: 'px-4 py-3',
  
  // Gaps
  gapSm: 'gap-2',
  gapMd: 'gap-3',
  gapLg: 'gap-4',
  gapXl: 'gap-6',
  
  // Margins
  sectionMargin: 'mb-6',
  sectionMarginLg: 'mb-8',
} as const;

/**
 * Timing Constants
 * Consistent timing for animations and interactions
 */
export const TIMING = {
  // Auto-advance delays
  autoAdvance: 400,           // ms - Delay before auto-advancing in wizards
  
  // Debounce delays
  searchDebounce: 300,        // ms - Search input debounce
  inputDebounce: 300,         // ms - General input debounce
  
  // Animation durations
  animationFast: 150,         // ms - Quick transitions
  animation: 300,             // ms - Standard animations
  animationSlow: 500,         // ms - Slower, more dramatic animations
  
  // Success/error display
  successDisplay: 2500,       // ms - How long to show success message
  errorDisplay: 5000,         // ms - How long to show error message
  toastDisplay: 3000,         // ms - Toast notification duration
  
  // Retry delays
  retryInitialDelay: 1000,    // ms - Initial retry delay
  retryMaxDelay: 8000,        // ms - Maximum retry delay
} as const;

/**
 * Focus Ring System
 * Consistent focus indicators for accessibility
 */
export const FOCUS_RINGS = {
  purple: 'focus:outline-none focus:ring-4 focus:ring-purple-500/30',
  orange: 'focus:outline-none focus:ring-4 focus:ring-orange-500/30',
  emerald: 'focus:outline-none focus:ring-4 focus:ring-emerald-500/30',
  gray: 'focus:outline-none focus:ring-2 focus:ring-gray-300',
  
  // Offset rings (for buttons with shadows)
  purpleOffset: 'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500',
  orangeOffset: 'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500',
  emeraldOffset: 'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500',
} as const;

/**
 * Touch Target Sizes
 * Minimum sizes for touch-friendly interactions
 */
export const TOUCH_TARGETS = {
  minimum: 'min-h-[44px]',      // 44px - iOS minimum
  button: 'h-12',                // 48px - Standard button
  buttonLg: 'h-14',              // 56px - Large button
  icon: 'w-12 h-12',             // 48px - Icon button
} as const;

/**
 * Typography Scale
 * Consistent text sizing and weights
 */
export const TYPOGRAPHY = {
  // Headings
  h1: 'text-3xl font-black',
  h2: 'text-2xl font-bold',
  h3: 'text-xl font-bold',
  h4: 'text-lg font-bold',
  
  // Body text
  body: 'text-base',
  bodyLg: 'text-lg',
  bodySm: 'text-sm',
  bodyXs: 'text-xs',
  
  // Special
  button: 'text-lg font-bold',
  label: 'text-sm font-semibold',
} as const;

/**
 * Z-Index Scale
 * Consistent layering system
 */
export const Z_INDEX = {
  base: 'z-0',
  dropdown: 'z-10',
  sticky: 'z-20',
  fixed: 'z-30',
  modalBackdrop: 'z-40',
  modal: 'z-50',
  popover: 'z-60',
  tooltip: 'z-70',
  notification: 'z-80',
  
  // Specific high values
  wizard: 'z-[9999]',
  errorOverlay: 'z-[10000]',
} as const;

/**
 * Transition Classes
 * Consistent transition effects
 */
export const TRANSITIONS = {
  all: 'transition-all',
  colors: 'transition-colors',
  transform: 'transition-transform',
  opacity: 'transition-opacity',
  
  // Durations
  fast: 'duration-150',
  normal: 'duration-300',
  slow: 'duration-500',
  
  // Easings
  easeOut: 'ease-out',
  easeIn: 'ease-in',
  easeInOut: 'ease-in-out',
} as const;

/**
 * Color Palette
 * Semantic color names for different contexts
 */
export const COLORS = {
  // Accent colors by context
  exits: {
    primary: 'purple',
    gradient: GRADIENTS.purple,
    button: GRADIENTS.purpleButton,
    shadow: SHADOWS.buttonPurple,
    focus: FOCUS_RINGS.purple,
  },
  behavior: {
    positive: {
      primary: 'emerald',
      gradient: GRADIENTS.emerald,
      button: GRADIENTS.emeraldButton,
      shadow: SHADOWS.buttonEmerald,
      focus: FOCUS_RINGS.emerald,
    },
    negative: {
      primary: 'orange',
      gradient: GRADIENTS.orange,
      button: GRADIENTS.orangeButton,
      shadow: SHADOWS.buttonOrange,
      focus: FOCUS_RINGS.orange,
    },
  },
} as const;

/**
 * Animation Variants
 * Framer Motion animation presets
 */
export const ANIMATION_VARIANTS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  },
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
  },
  staggerItem: (index: number) => ({
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { delay: Math.min(index * 0.03, 0.3) },
  }),
} as const;

/**
 * Breakpoints
 * Responsive design breakpoints
 */
export const BREAKPOINTS = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

/**
 * Safe Area Insets
 * CSS for handling notched devices
 */
export const SAFE_AREA = {
  top: 'pt-[max(12px,env(safe-area-inset-top))]',
  bottom: 'pb-[max(24px,env(safe-area-inset-bottom))]',
  left: 'pl-[env(safe-area-inset-left)]',
  right: 'pr-[env(safe-area-inset-right)]',
} as const;

/**
 * Helper function to get accent color theme
 */
export function getAccentTheme(color: 'purple' | 'orange' | 'emerald') {
  const themes = {
    purple: {
      gradient: GRADIENTS.purple,
      button: GRADIENTS.purpleButton,
      shadow: SHADOWS.buttonPurple,
      shadowHover: SHADOWS.buttonPurpleHover,
      shadowActive: SHADOWS.buttonPurpleActive,
      focus: FOCUS_RINGS.purple,
      bg: 'from-purple-50',
      text: 'text-purple-600',
    },
    orange: {
      gradient: GRADIENTS.orange,
      button: GRADIENTS.orangeButton,
      shadow: SHADOWS.buttonOrange,
      shadowHover: SHADOWS.buttonOrangeHover,
      shadowActive: SHADOWS.buttonOrangeActive,
      focus: FOCUS_RINGS.orange,
      bg: 'from-orange-50',
      text: 'text-orange-600',
    },
    emerald: {
      gradient: GRADIENTS.emerald,
      button: GRADIENTS.emeraldButton,
      shadow: SHADOWS.buttonEmerald,
      shadowHover: SHADOWS.buttonEmeraldHover,
      shadowActive: SHADOWS.buttonEmeraldActive,
      focus: FOCUS_RINGS.emerald,
      bg: 'from-emerald-50',
      text: 'text-emerald-600',
    },
  };
  
  return themes[color];
}

/**
 * Export all tokens as a single object for convenience
 */
export const DESIGN_TOKENS = {
  shadows: SHADOWS,
  gradients: GRADIENTS,
  borderRadius: BORDER_RADIUS,
  spacing: SPACING,
  timing: TIMING,
  focusRings: FOCUS_RINGS,
  touchTargets: TOUCH_TARGETS,
  typography: TYPOGRAPHY,
  zIndex: Z_INDEX,
  transitions: TRANSITIONS,
  colors: COLORS,
  animationVariants: ANIMATION_VARIANTS,
  breakpoints: BREAKPOINTS,
  safeArea: SAFE_AREA,
} as const;

export default DESIGN_TOKENS;
