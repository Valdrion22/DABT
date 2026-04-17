/**
 * Dashboard Theme Constants
 * Centralized color palette and design tokens to replace hardcoded values
 * Following Dabt design system and code standards
 */

// Color Palette - Primary colors from tech stack
export const COLORS = {
  // Primary purple palette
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
  
  // Semantic colors
  success: {
    bg: '#D1FAE5',
    border: '#A7F3D0',
    text: '#059669',
    accent: '#10B981',
  },
  
  warning: {
    bg: '#FEF3C7',
    border: '#FDE68A',
    text: '#D97706',
    accent: '#F59E0B',
  },
  
  error: {
    bg: '#FFE4E6',
    border: '#FECDD3',
    text: '#F43F5E',
    accent: '#EF4444',
  },
  
  info: {
    bg: '#DBEAFE',
    border: '#BFDBFE',
    text: '#2563EB',
    accent: '#3B82F6',
  },
  
  // Neutral slate palette
  slate: {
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

// Status-specific styling configuration
export const STATUS_STYLES = {
  done: {
    badge: { bg: '#F0FDF4', color: '#166534', text: 'Done' },
    actionClass: 'text-slate-400 hover:text-slate-600',
    cardClass: 'bg-white border border-slate-100 opacity-70',
    dotBg: COLORS.success.bg,
    dotBorder: COLORS.success.border,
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
    badge: { bg: COLORS.slate[50], color: COLORS.slate[400], text: 'Upcoming' },
    actionClass: 'text-slate-400 hover:text-slate-600 font-semibold text-sm border border-slate-200 px-4 py-1.5 rounded-lg hover:bg-slate-50',
    cardClass: 'bg-white border border-slate-100 opacity-80',
    dotBg: COLORS.slate[100],
    dotBorder: COLORS.slate[300],
  },
} as const;

// Quick link color mappings
export const QUICK_LINK_COLORS = {
  'Print Codes': { color: COLORS.primary[700], bg: COLORS.primary[100] },
  'Exit Scanner': { color: COLORS.warning.text, bg: COLORS.warning.bg },
  'Students': { color: COLORS.success.text, bg: COLORS.success.bg },
  'Where is Student': { color: COLORS.info.text, bg: COLORS.info.bg },
  'Reports': { color: COLORS.primary[600], bg: COLORS.primary[100] },
  'Settings': { color: COLORS.slate[500], bg: COLORS.slate[100] },
} as const;

// Font families for Arabic and English
export const FONTS = {
  arabic: '"IBM Plex Arabic", "Noto Sans Arabic", sans-serif',
  display: 'var(--font-display, "Plus Jakarta Sans", sans-serif)',
  mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
} as const;
