/**
 * Design System Tokens
 * 
 * Centralized design tokens following Apple/Figma/Notion standards
 * All visual properties should reference these tokens for consistency
 * 
 * @version 1.0.0
 */

export const designTokens = {
  /**
   * Color System
   * Semantic colors with light/dark mode support
   */
  colors: {
    // Brand Colors
    brand: {
      primary: '#7C3AED',      // Purple 600
      primaryHover: '#6D28D9', // Purple 700
      primaryLight: '#F3E8FF', // Purple 50
      secondary: '#3B82F6',    // Blue 600
      accent: '#F59E0B',       // Amber 500
    },

    // Semantic Colors
    semantic: {
      success: '#10B981',      // Green 500
      successLight: '#DCFCE7', // Green 50
      warning: '#F59E0B',      // Amber 500
      warningLight: '#FEF3C7', // Amber 50
      error: '#EF4444',        // Red 500
      errorLight: '#FEE2E2',   // Red 50
      info: '#3B82F6',         // Blue 500
      infoLight: '#DBEAFE',    // Blue 50
    },

    // Neutral Scale (Slate)
    neutral: {
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
    },

    // Surface Colors
    surface: {
      base: '#FFFFFF',
      elevated: '#FFFFFF',
      overlay: 'rgba(0, 0, 0, 0.5)',
      backdrop: 'rgba(255, 255, 255, 0.8)',
    },

    // Text Colors
    text: {
      primary: '#0F172A',      // Slate 900
      secondary: '#475569',    // Slate 600
      tertiary: '#94A3B8',     // Slate 400
      disabled: '#CBD5E1',     // Slate 300
      inverse: '#FFFFFF',
    },

    // Border Colors
    border: {
      default: '#E2E8F0',      // Slate 200
      strong: '#CBD5E1',       // Slate 300
      subtle: '#F1F5F9',       // Slate 100
    },
  },

  /**
   * Typography System
   * Following Apple's SF Pro and Notion's Inter
   */
  typography: {
    // Font Families
    fontFamily: {
      sans: 'var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      mono: 'var(--font-mono), "SF Mono", Monaco, "Cascadia Code", monospace',
      arabic: 'var(--font-arabic), "Noto Sans Arabic", sans-serif',
    },

    // Font Sizes (rem)
    fontSize: {
      xs: '0.75rem',      // 12px
      sm: '0.875rem',     // 14px
      base: '1rem',       // 16px
      lg: '1.125rem',     // 18px
      xl: '1.25rem',      // 20px
      '2xl': '1.5rem',    // 24px
      '3xl': '1.875rem',  // 30px
      '4xl': '2.25rem',   // 36px
      '5xl': '3rem',      // 48px
      '6xl': '3.75rem',   // 60px
    },

    // Font Weights
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },

    // Line Heights
    lineHeight: {
      none: 1,
      tight: 1.25,
      snug: 1.375,
      normal: 1.5,
      relaxed: 1.625,
      loose: 2,
    },

    // Letter Spacing
    letterSpacing: {
      tighter: '-0.05em',
      tight: '-0.025em',
      normal: '0',
      wide: '0.025em',
      wider: '0.05em',
      widest: '0.1em',
    },
  },

  /**
   * Spacing System
   * 4px base unit (0.25rem)
   */
  spacing: {
    0: '0',
    1: '0.25rem',    // 4px
    2: '0.5rem',     // 8px
    3: '0.75rem',    // 12px
    4: '1rem',       // 16px
    5: '1.25rem',    // 20px
    6: '1.5rem',     // 24px
    8: '2rem',       // 32px
    10: '2.5rem',    // 40px
    12: '3rem',      // 48px
    16: '4rem',      // 64px
    20: '5rem',      // 80px
    24: '6rem',      // 96px
    32: '8rem',      // 128px
  },

  /**
   * Border Radius
   * Smooth, modern curves
   */
  borderRadius: {
    none: '0',
    sm: '0.375rem',   // 6px
    base: '0.5rem',   // 8px
    md: '0.75rem',    // 12px
    lg: '1rem',       // 16px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.75rem', // 28px
    full: '9999px',
  },

  /**
   * Shadows
   * Subtle, layered elevation
   */
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)',
    
    // Colored shadows for CTAs
    purple: '0 8px 24px -4px rgba(124, 58, 237, 0.3)',
    blue: '0 8px 24px -4px rgba(59, 130, 246, 0.3)',
    green: '0 8px 24px -4px rgba(16, 185, 129, 0.3)',
    red: '0 8px 24px -4px rgba(239, 68, 68, 0.3)',
  },

  /**
   * Animation Timing
   * Apple-inspired easing curves
   */
  animation: {
    // Duration (ms)
    duration: {
      instant: 0,
      fast: 150,
      base: 250,
      slow: 350,
      slower: 500,
    },

    // Easing Functions
    easing: {
      // Apple's standard easing
      standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
      // Accelerate (ease-in)
      accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)',
      // Decelerate (ease-out)
      decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
      // Sharp (ease-in-out)
      sharp: 'cubic-bezier(0.4, 0.0, 0.6, 1)',
      // Spring (bouncy)
      spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    },

    // Framer Motion Variants
    variants: {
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
      slideRight: {
        initial: { opacity: 0, x: -20 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: 20 },
      },
    },
  },

  /**
   * Z-Index Scale
   * Consistent layering
   */
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    fixed: 1200,
    modalBackdrop: 1300,
    modal: 1400,
    popover: 1500,
    tooltip: 1600,
    notification: 1700,
  },

  /**
   * Breakpoints
   * Mobile-first responsive design
   */
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  /**
   * Touch Targets
   * Minimum sizes for accessibility
   */
  touchTarget: {
    minimum: '44px',
    recommended: '48px',
    comfortable: '56px',
  },
} as const;

/**
 * Type-safe design token access
 */
export type DesignTokens = typeof designTokens;

/**
 * Helper function to get nested token values
 */
export function getToken<T extends keyof DesignTokens>(
  category: T,
  ...path: string[]
): any {
  let value: any = designTokens[category];
  for (const key of path) {
    value = value?.[key];
  }
  return value;
}

/**
 * CSS Custom Properties Generator
 * Generates CSS variables from design tokens
 */
export function generateCSSVariables(): string {
  const vars: string[] = [];

  // Colors
  Object.entries(designTokens.colors.brand).forEach(([key, value]) => {
    vars.push(`--color-brand-${key}: ${value};`);
  });

  Object.entries(designTokens.colors.semantic).forEach(([key, value]) => {
    vars.push(`--color-semantic-${key}: ${value};`);
  });

  Object.entries(designTokens.colors.neutral).forEach(([key, value]) => {
    vars.push(`--color-neutral-${key}: ${value};`);
  });

  // Spacing
  Object.entries(designTokens.spacing).forEach(([key, value]) => {
    vars.push(`--spacing-${key}: ${value};`);
  });

  // Border Radius
  Object.entries(designTokens.borderRadius).forEach(([key, value]) => {
    vars.push(`--radius-${key}: ${value};`);
  });

  return `:root {\n  ${vars.join('\n  ')}\n}`;
}
