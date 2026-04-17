/**
 * Teacher Data Hook - REFACTORED
 * 
 * ⚠️ This hook NO LONGER fetches data client-side
 * Data should be fetched in Server Components and passed as props
 * This hook only provides real-time updates
 * 
 * @version 2.0.0 - Real-time only, no client-side fetching
 */

'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Hook for real-time schedule updates
 * Pass initial schedule from server component
 */
export function useRealtimeSchedule(initialSchedule: any[] = []) {
  const [schedule, setSchedule] = useState(initialSchedule);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel('schedules')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'schedules',
        },
        () => {
          // Schedule changed, trigger refresh
          // In a real app, you might want to refetch or update optimistically
          setSchedule(initialSchedule);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [initialSchedule]);

  return schedule;
}

/**
 * Hook for real-time activity updates
 * Pass initial activities from server component
 */
export function useRealtimeActivity(schoolId: number, initialActivities: any[] = []) {
  const [activities, setActivities] = useState(initialActivities);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel('scan_events')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'scan_events',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload: any) => {
          // Add new activity to the top
          setActivities((prev) => [payload.new, ...prev].slice(0, 10));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);

  return activities;
}

/**
 * @deprecated Use server-side queries instead
 * This is kept for backward compatibility but should not be used
 */
export function useTeacherStats() {
  console.warn(
    'useTeacherStats is deprecated. Fetch stats in Server Component using getTeacherDashboardStats()'
  );
  return {
    stats: null,
    isLoading: false,
    error: 'This hook is deprecated. Use server-side queries.',
    refresh: () => {},
  };
}

/**
 * @deprecated Use server-side queries instead
 */
export function useTeacherSchedule() {
  console.warn(
    'useTeacherSchedule is deprecated. Fetch schedule in Server Component'
  );
  return {
    schedule: [],
    isLoading: false,
    error: 'This hook is deprecated. Use server-side queries.',
    refresh: () => {},
  };
}

/**
 * @deprecated Use server-side queries instead
 */
export function useRecentActivity() {
  console.warn(
    'useRecentActivity is deprecated. Fetch activity in Server Component using getRecentActivity()'
  );
  return {
    activities: [],
    isLoading: false,
    error: 'This hook is deprecated. Use server-side queries.',
    refresh: () => {},
  };
}

/**
 * @deprecated Use server-side queries instead
 */
export function useWeeklyStats() {
  console.warn(
    'useWeeklyStats is deprecated. Fetch stats in Server Component'
  );
  return {
    weeklyStats: null,
    isLoading: false,
    error: 'This hook is deprecated. Use server-side queries.',
    refresh: () => {},
  };
}

/**
 * @deprecated Use server-side queries instead
 */
export function useTeacherAlerts() {
  console.warn(
    'useTeacherAlerts is deprecated. Generate alerts in Server Component'
  );
  return {
    alerts: [],
    isLoading: false,
    error: 'This hook is deprecated. Use server-side queries.',
    refresh: () => {},
  };
}
