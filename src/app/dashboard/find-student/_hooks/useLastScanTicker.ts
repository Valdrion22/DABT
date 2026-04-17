import { useEffect, useState } from 'react'
import { SCAN_TICKER_INTERVAL_MS } from '../_constants'
import { formatScanTime } from '../_utils/formatScanTime'

// Hook to update "X minutes ago" text every 60 seconds
export function useLastScanTicker(lastScanAt: string | undefined, locale: 'ar' | 'en' = 'ar'): string {
  const [formattedTime, setFormattedTime] = useState<string>(() => {
    if (!lastScanAt) return ''
    return formatScanTime(lastScanAt, locale)
  })

  useEffect(() => {
    if (!lastScanAt) {
      setFormattedTime('')
      return
    }

    // Update immediately
    setFormattedTime(formatScanTime(lastScanAt, locale))

    // Then update every 60 seconds
    const interval = setInterval(() => {
      setFormattedTime(formatScanTime(lastScanAt, locale))
    }, SCAN_TICKER_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [lastScanAt, locale])

  return formattedTime
}
