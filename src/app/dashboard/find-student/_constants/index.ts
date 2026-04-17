import type { RequestReason, StudentStatus } from '../_types'

// Sizing
export const MIN_TAP_TARGET_PX = 44

// Timing
export const SEARCH_DEBOUNCE_MS = 280
export const SCAN_TICKER_INTERVAL_MS = 60_000

// Limits
export const MAX_EXCUSE_NOTE_CHARS = 200
export const MAX_SEARCH_RESULTS = 8

// Duration options for excuse form (minutes)
export const DURATION_OPTIONS_MIN = [5, 10, 15, 20, 30] as const
export const REST_OF_PERIOD_MIN = 999

// Reasons
export const REQUEST_REASONS: readonly RequestReason[] = [
  'test',
  'counseling',
  'admin',
  'library',
  'other',
] as const

export const REASON_LABELS: Record<RequestReason, { ar: string; en: string }> = {
  test: { ar: 'اختبار', en: 'For a test' },
  counseling: { ar: 'إرشاد', en: 'Counseling' },
  admin: { ar: 'إداري', en: 'Administrative' },
  library: { ar: 'مكتبة', en: 'Library' },
  other: { ar: 'أخرى', en: 'Other' },
}

// Status visual config — each status has text, bg, border, and dot colors
export const STATUS_COLORS: Record<
  StudentStatus,
  { text: string; bg: string; border: string; dot: string }
> = {
  in_class: {
    text: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-200',
    dot: 'bg-green-500',
  },
  on_exit: {
    text: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  overdue: {
    text: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-200',
    dot: 'bg-red-500',
  },
  no_session: {
    text: 'text-zinc-500',
    bg: 'bg-zinc-50',
    border: 'border-zinc-200',
    dot: 'bg-zinc-400',
  },
}

export const STATUS_LABELS: Record<StudentStatus, { ar: string; en: string }> = {
  in_class: { ar: 'في الصف', en: 'In class' },
  on_exit: { ar: 'في خروج', en: 'On exit' },
  overdue: { ar: 'متأخر', en: 'Overdue' },
  no_session: { ar: 'لا يوجد حصة', en: 'No session' },
}
