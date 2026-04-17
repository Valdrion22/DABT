/**
 * Principal Data Hook - REFACTORED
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
 * Hook for real-time principal dashboard stats
 * Pass initial stats from server component
 */
export function useRealtimePrincipalStats(initialStats: any) {
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    const supabase = createClient();

    // Subscribe to multiple tables for comprehensive updates
    const attendanceChannel = supabase
      .channel('principal_attendance')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'attendance_logs',
        },
        () => {
          setStats((prev: any) => ({
            ...prev,
            presentToday: prev.presentToday + 1,
            attendanceRate: Math.round(
              ((prev.presentToday + 1) / prev.totalStudents) * 100
            ),
          }));
        }
      )
      .subscribe();

    const behaviorChannel = supabase
      .channel('principal_behavior')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'behavior_incidents',
        },
        () => {
          setStats((prev: any) => ({
            ...prev,
            incidentsToday: prev.incidentsToday + 1,
          }));
        }
      )
      .subscribe();

    const exitsChannel = supabase
      .channel('principal_exits')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT' && payload.new.status === 'pending') {
            setStats((prev: any) => ({
              ...prev,
              pendingExits: prev.pendingExits + 1,
            }));
          } else if (
            payload.eventType === 'UPDATE' &&
            payload.old.status === 'pending' &&
            payload.new.status === 'approved'
          ) {
            setStats((prev: any) => ({
              ...prev,
              pendingExits: Math.max(0, prev.pendingExits - 1),
              activeExits: prev.activeExits + 1,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(attendanceChannel);
      supabase.removeChannel(behaviorChannel);
      supabase.removeChannel(exitsChannel);
    };
  }, []);

  return stats;
}

/**
 * @deprecated Use server-side queries instead
 */
export function usePrincipalStats() {
  console.warn(
    'usePrincipalStats is deprecated. Fetch stats in Server Component using getPrincipalDashboardStats()'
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
export function usePrincipalData() {
  console.warn(
    'usePrincipalData is deprecated. Fetch data in Server Component'
  );
  return {
    data: null,
    isLoading: false,
    error: 'This hook is deprecated. Use server-side queries.',
    refresh: () => {},
  };
}
