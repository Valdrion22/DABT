import { useState, useEffect } from 'react';

interface UseCurrentTimeOptions {
  /** Update interval in milliseconds (default: 1000ms / 1 second) */
  updateInterval?: number;
  /** Locale for time/date formatting (default: 'en-US') */
  locale?: string;
  /** Timezone for time/date display (default: system timezone) */
  timeZone?: string;
}

interface CurrentTime {
  /** Formatted time string (HH:MM) */
  time: string;
  /** Formatted date string (e.g., "Mon, Jan 1") */
  date: string;
  /** Unix timestamp in milliseconds */
  timestamp: number;
  /** Full Date object for custom formatting */
  dateObject: Date;
}

/**
 * Hook for real-time clock display
 * 
 * Provides automatically updating time and date values with customizable
 * formatting and update intervals. Cleans up interval on unmount.
 * 
 * @example
 * ```tsx
 * // Update every second
 * const { time, date } = useCurrentTime();
 * 
 * // Update every minute (more efficient)
 * const { time, date } = useCurrentTime({ updateInterval: 60000 });
 * 
 * // Custom locale and timezone
 * const { time, date } = useCurrentTime({ 
 *   locale: 'ar-OM', 
 *   timeZone: 'Asia/Muscat' 
 * });
 * ```
 */
export function useCurrentTime(options: UseCurrentTimeOptions = {}): CurrentTime {
  const { 
    updateInterval = 1000, // Default: update every second
    locale = 'en-US',
    timeZone 
  } = options;

  // Initialize with current time to avoid flash of incorrect time
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    // Update immediately on mount
    setCurrentTime(new Date());

    // Set up interval for continuous updates
    const intervalId = setInterval(() => {
      setCurrentTime(new Date());
    }, updateInterval);

    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, [updateInterval]);

  // Format time as HH:MM in 24-hour format
  const time = currentTime.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone
  });

  // Format date as "Weekday, Month Day"
  const date = currentTime.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone
  });

  return {
    time,
    date,
    timestamp: currentTime.getTime(),
    dateObject: currentTime
  };
}
