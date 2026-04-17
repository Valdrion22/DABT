/**
 * Dashboard Design Tokens & Configuration
 * Centralized design system values to replace inline styles
 * Following Dabt's purple-first color palette
 */

import type { LucideIcon } from 'lucide-react';

// ============================================================================
// COLOR PALETTE (from tech.md design system)
// ============================================================================

export const COLORS = {
  primary: {
    50: '#F5F3FF',
    100: '#EDE9FE',
    200: '#DDD6FE',
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#8B5CF6',
    600: '#7C3AED',
    700: '#6D28D9',
    800: '#5B21B6',
    900: '#4C1D95',
  },
  success: {
    50: '#F0FDF4',
    100: '#D1FAE5',
    500: '#10B981',
    600: '#059669',
    700: '#047857',
  },
  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    500: '#F59E0B',
    600: '#D97706',
  },
  error: {
    50: '#FFF1F2',
    100: '#FFE4E6',
    500: '#F43F5E',
    600: '#E11D48',
  },
  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    500: '#3B82F6',
    600: '#2563EB',
  },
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
} as const;

// ============================================================================
// SCHEDULE STATUS TYPES & CONFIG
// ============================================================================

export type ScheduleStatus = 'done' | 'active' | 'next' | 'upcoming';

export interface StatusConfig {
  badge: {
    bg: string;
    color: string;
    text: string;
  };
  actionClass: string;
  cardClass: string;
  dotBg: string;
  dotBorder: string;
  dotPulse?: boolean;
}

export const STATUS_CONFIG: Record<ScheduleStatus, StatusConfig> = {
  done: {
    badge: { bg: COLORS.success[50], color: COLORS.success[700], text: 'Done' },
    actionClass: 'text-slate-400 hover:text-slate-600',
    cardClass: 'bg-white border border-slate-100 opacity-70',
    dotBg: COLORS.success[100],
    dotBorder: COLORS.success[500],
  },
  active: {
    badge: { bg: COLORS.primary[700], color: '#FFFFFF', text: 'Now' },
    actionClass: 'text-white bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-lg font-semibold text-sm',
    cardClass: 'border-0 shadow-lg shadow-violet-200/60',
    dotBg: COLORS.primary[700],
    dotBorder: COLORS.primary[300],
    dotPulse: true,
  },
  next: {
    badge: { bg: COLORS.primary[100], color: COLORS.primary[800], text: 'Next' },
    actionClass: 'text-violet-600 hover:text-violet-800 font-semibold text-sm border border-violet-200 px-4 py-1.5 rounded-lg hover:bg-violet-50',
    cardClass: 'bg-white border border-violet-100',
    dotBg: COLORS.primary[200],
    dotBorder: COLORS.primary[600],
  },
  upcoming: {
    badge: { bg: COLORS.neutral[50], color: COLORS.neutral[400], text: 'Upcoming' },
    actionClass: 'text-slate-400 hover:text-slate-600 font-semibold text-sm border border-slate-200 px-4 py-1.5 rounded-lg hover:bg-slate-50',
    cardClass: 'bg-white border border-slate-100 opacity-80',
    dotBg: COLORS.neutral[100],
    dotBorder: COLORS.neutral[300],
  },
} as const;

// ============================================================================
// ALERT TYPES & CONFIG
// ============================================================================

export type AlertType = 'warn' | 'info' | 'error';

export interface AlertConfig {
  bg: string;
  borderColor: string;
  iconColor: string;
}

export const ALERT_CONFIG: Record<AlertType, AlertConfig> = {
  warn: {
    bg: COLORS.warning[50],
    borderColor: COLORS.warning[500],
    iconColor: COLORS.warning[600],
  },
  info: {
    bg: COLORS.info[50],
    borderColor: COLORS.info[500],
    iconColor: COLORS.info[600],
  },
  error: {
    bg: COLORS.error[50],
    borderColor: COLORS.error[500],
    iconColor: COLORS.error[600],
  },
} as const;

// ============================================================================
// QUICK LINK CONFIG
// ============================================================================

export interface QuickLinkConfig {
  title: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  href?: string;
}

// ============================================================================
// RESPONSIVE SCALE CONFIG
// ============================================================================

/**
 * Responsive scale configuration for dashboard content
 * Applies different scales based on screen size to prevent overflow
 */
export const SCALE_CONFIG = {
  // Mobile: no scale (100%)
  mobile: 'scale-100',
  // Tablet: slight scale (110%)
  tablet: 'md:scale-110',
  // Desktop: medium scale (120%)
  desktop: 'lg:scale-[1.2]',
  // Large desktop: full scale (125%)
  large: 'xl:scale-125',
} as const;

/**
 * Combined responsive scale classes
 * Use this instead of a single scale-125 to prevent mobile overflow
 */
export const RESPONSIVE_SCALE = `${SCALE_CONFIG.mobile} ${SCALE_CONFIG.tablet} ${SCALE_CONFIG.desktop} ${SCALE_CONFIG.large}` as const;

// ============================================================================
// GREETINGS
// ============================================================================

export const GREETINGS = {
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
} as const;

export type GreetingType = keyof typeof GREETINGS;

// ============================================================================
// TEST IDS (for testing)
// ============================================================================

export const TEST_IDS = {
  hero: 'dashboard-hero',
  takeAttendanceButton: 'take-attendance-button',
  currentClass: 'current-class-card',
  stats: 'dashboard-stats',
} as const;
