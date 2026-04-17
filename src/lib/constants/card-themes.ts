/**
 * Card Theme Configuration
 * Centralized color themes for dashboard cards
 * 
 * Benefits:
 * - Single source of truth for card styling
 * - Type-safe theme selection
 * - Easy to add new themes
 * - Consistent color usage across components
 */

/**
 * Card theme configuration object
 * Each theme includes all necessary styling properties
 */
export const CARD_THEMES = {
  primary: {
    // Gradient for backgrounds
    gradient: 'from-purple-500 to-purple-600',
    // Light background for icon containers
    background: 'bg-purple-50',
    // Dim background for hover states
    backgroundDim: 'bg-primary-dim',
    // Vibrant text color
    text: 'text-primary-vibrant',
    // Border color
    border: 'border-purple-200',
    // Shadow/glow effect
    glow: 'shadow-primary-glow',
    // Icon color
    icon: 'text-primary',
  },
  secondary: {
    gradient: 'from-purple-600 to-indigo-600',
    background: 'bg-purple-50',
    backgroundDim: 'bg-secondary-dim',
    text: 'text-secondary-vibrant',
    border: 'border-purple-200',
    glow: 'shadow-secondary-glow',
    icon: 'text-secondary',
  },
  success: {
    gradient: 'from-green-500 to-emerald-600',
    background: 'bg-green-50',
    backgroundDim: 'bg-success-dim',
    text: 'text-success-vibrant',
    border: 'border-green-200',
    glow: 'shadow-success-glow',
    icon: 'text-success',
  },
  warning: {
    gradient: 'from-orange-500 to-amber-600',
    background: 'bg-orange-50',
    backgroundDim: 'bg-warning-dim',
    text: 'text-warning-vibrant',
    border: 'border-orange-200',
    glow: 'shadow-warning-glow',
    icon: 'text-warning',
  },
  info: {
    gradient: 'from-blue-500 to-purple-600',
    background: 'bg-blue-50',
    backgroundDim: 'bg-info-dim',
    text: 'text-accent-blue',
    border: 'border-blue-200',
    glow: 'shadow-rainbow',
    icon: 'text-info',
  },
  danger: {
    gradient: 'from-red-500 to-rose-600',
    background: 'bg-red-50',
    backgroundDim: 'bg-danger-dim',
    text: 'text-danger',
    border: 'border-red-200',
    glow: 'shadow-secondary-glow',
    icon: 'text-danger',
  },
} as const;

/**
 * Type-safe theme names
 * Use this type for component props
 */
export type CardTheme = keyof typeof CARD_THEMES;

/**
 * Helper function to get theme configuration
 * Provides type-safe access to theme properties
 * 
 * @param theme - The theme name
 * @returns Theme configuration object
 * 
 * @example
 * const theme = getCardTheme('primary');
 * <div className={theme.background}>...</div>
 */
export function getCardTheme(theme: CardTheme) {
  return CARD_THEMES[theme];
}

/**
 * Alert severity theme configuration
 * Maps alert severity levels to visual themes
 */
export const ALERT_THEMES = {
  attention: {
    // Vibrant Amber / Gold
    indicatorColor: 'bg-gradient-sunset',
    iconBg: 'bg-warning-dim',
    iconColor: 'text-warning-vibrant',
    iconBgDuotone: 'bg-gradient-to-br from-amber-100 to-orange-100',
    glowColor: 'shadow-warning-glow',
  },
  urgent: {
    // Deep Purple / Indigo
    indicatorColor: 'bg-gradient-secondary',
    iconBg: 'bg-danger-dim',
    iconColor: 'text-secondary-vibrant',
    iconBgDuotone: 'bg-gradient-to-br from-purple-100 to-indigo-100',
    glowColor: 'shadow-secondary-glow',
  },
  positive: {
    // Bright Green
    indicatorColor: 'bg-gradient-success',
    iconBg: 'bg-success-dim',
    iconColor: 'text-success-vibrant',
    iconBgDuotone: 'bg-gradient-to-br from-emerald-100 to-green-100',
    glowColor: 'shadow-success-glow',
  },
  info: {
    // Vibrant Blue
    indicatorColor: 'bg-gradient-ocean',
    iconBg: 'bg-info-dim',
    iconColor: 'text-accent-blue',
    iconBgDuotone: 'bg-gradient-to-br from-blue-100 to-purple-100',
    glowColor: 'shadow-rainbow',
  },
} as const;

/**
 * Type-safe alert severity names
 */
export type AlertSeverity = keyof typeof ALERT_THEMES;

/**
 * Helper function to get alert theme configuration
 * 
 * @param severity - The alert severity level
 * @returns Alert theme configuration object
 * 
 * @example
 * const theme = getAlertTheme('urgent');
 * <div className={theme.iconBg}>...</div>
 */
export function getAlertTheme(severity: AlertSeverity) {
  return ALERT_THEMES[severity];
}

/**
 * Trend badge theme configuration
 * Maps trend types to visual styles
 */
export const TREND_THEMES = {
  up: {
    background: 'bg-success-dim',
    text: 'text-success-vibrant',
    icon: 'text-success-vibrant',
  },
  down: {
    background: 'bg-danger-dim',
    text: 'text-danger',
    icon: 'text-danger',
  },
  neutral: {
    background: 'bg-slate-100',
    text: 'text-slate-600',
    icon: 'text-slate-600',
  },
  attention: {
    background: 'bg-warning-dim',
    text: 'text-warning-vibrant',
    icon: 'text-warning-vibrant',
  },
} as const;

/**
 * Type-safe trend types
 */
export type TrendType = keyof typeof TREND_THEMES;

/**
 * Helper function to get trend badge styles
 * Determines the appropriate theme based on trend text
 * 
 * @param trend - The trend text (e.g., "+2.1%", "attention needed")
 * @returns Trend theme configuration object
 * 
 * @example
 * const theme = getTrendTheme("+5.2%");
 * <div className={theme.background}>...</div>
 */
export function getTrendTheme(trend: string): typeof TREND_THEMES[TrendType] {
  if (trend.includes('+')) {
    return TREND_THEMES.up;
  }
  if (trend.includes('-')) {
    return TREND_THEMES.down;
  }
  if (trend.includes('attention')) {
    return TREND_THEMES.attention;
  }
  return TREND_THEMES.neutral;
}
