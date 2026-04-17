import { formatDistanceToNow } from 'date-fns'
import { ar } from 'date-fns/locale/ar'
import { enUS } from 'date-fns/locale/en-US'

export function formatScanTime(isoString: string, locale: 'ar' | 'en' = 'ar'): string {
  const date = new Date(isoString)
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: locale === 'ar' ? ar : enUS,
  })
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function getMinutesAgo(isoString: string): number {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  return Math.floor(diffMs / 60000)
}
