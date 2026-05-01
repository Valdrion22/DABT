/**
 * Realtime Dashboard Hook
 * Replaces all polling with efficient realtime subscriptions
 * 
 * OPTIMIZED: Debounced invalidations to prevent request storms
 * 
 * Usage:
 * ```tsx
 * function Dashboard() {
 *   useRealtimeDashboard(); // That's it!
 *   // All your queries will auto-update when data changes
 * }
 * ```
 */

import { useEffect, useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { subscribeToSchoolData } from '@/lib/realtime/subscriptions';
import { createClient } from '@/lib/supabase/client';

// OPTIMIZATION: Debounce invalidations to prevent request storms
function useDebouncedInvalidation(queryClient: any, delay: number = 1000) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingInvalidations = useRef<Set<string>>(new Set());

  const scheduleInvalidation = (queryKey: string) => {
    pendingInvalidations.current.add(queryKey);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const keys = Array.from(pendingInvalidations.current);
      keys.forEach(key => {
        console.log('[Realtime] Invalidating:', key);
        queryClient.invalidateQueries({ queryKey: [key] });
      });
      pendingInvalidations.current.clear();
    }, delay);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return scheduleInvalidation;
}

export function useRealtimeDashboard() {
  const queryClient = useQueryClient();
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const scheduleInvalidation = useDebouncedInvalidation(queryClient, 1000);

  // Get schoolId from users table (matches RLS policy check)
  useEffect(() => {
    // Prevent double fetch in React Strict Mode
    if (initialized) return;
    setInitialized(true);
    
    const supabase = createClient();
    
    const fetchSchoolId = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;

      // Query users table to get school_id (same source RLS policies use)
      const { data: userData } = await supabase
        .from('users')
        .select('school_id')
        .eq('id', session.user.id)
        .eq('is_active', true)
        .single<{ school_id: string }>();

      setSchoolId(userData?.school_id || null);
    };

    fetchSchoolId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once

  useEffect(() => {
    if (!schoolId) return;

    console.log('[Realtime] Starting dashboard sync for school:', schoolId);

    // Subscribe to all school data changes
    const unsubscribe = subscribeToSchoolData(schoolId, {
      // OPTIMIZED: Debounced invalidations
      onBehaviorChange: () => {
        console.log('[Realtime] Behavior data changed');
        scheduleInvalidation('behavior');
        scheduleInvalidation('dashboard-pending-counts');
        scheduleInvalidation('dashboard-activity');
      },

      onExitChange: () => {
        console.log('[Realtime] Exit data changed');
        scheduleInvalidation('exits');
        scheduleInvalidation('dashboard-pending-counts');
        scheduleInvalidation('dashboard-activity');
      },

      onAttendanceChange: () => {
        console.log('[Realtime] Attendance data changed');
        scheduleInvalidation('attendance');
        scheduleInvalidation('teacher-schedule-optimized');
      },

      onAlertChange: () => {
        console.log('[Realtime] Alert data changed');
        scheduleInvalidation('alerts');
      },
    });

    return () => {
      console.log('[Realtime] Stopping dashboard sync');
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId]); // Only re-subscribe when schoolId changes
}

/**
 * Realtime hook for specific table
 */
export function useRealtimeTable(
  table: 'behavior' | 'exits' | 'attendance' | 'alerts',
  schoolId?: string
) {
  const queryClient = useQueryClient();
  const [sessionSchoolId, setSessionSchoolId] = useState<string | null>(null);

  // Get schoolId from users table if not provided (matches RLS policy check)
  useEffect(() => {
    if (schoolId) return;
    
    const supabase = createClient();
    
    const fetchSchoolId = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;

      // Query users table to get school_id (same source RLS policies use)
      const { data: userData } = await supabase
        .from('users')
        .select('school_id')
        .eq('id', session.user.id)
        .eq('is_active', true)
        .single<{ school_id: string }>();

      setSessionSchoolId(userData?.school_id || null);
    };

    fetchSchoolId();
  }, [schoolId]);

  const effectiveSchoolId = schoolId || sessionSchoolId;

  useEffect(() => {
    if (!effectiveSchoolId) return;

    const tableMap = {
      behavior: 'behavior_incidents',
      exits: 'exit_requests',
      attendance: 'scan_sessions',
      alerts: 'alert_log',
    } as const;

    const tableName = tableMap[table];

    console.log(`[Realtime] Subscribing to ${tableName}`);

    const { subscribeToTable } = require('@/lib/realtime/subscriptions');

    const unsubscribe = subscribeToTable({
      table: tableName,
      filter: `school_id=eq.${effectiveSchoolId}`,
      onChange: () => {
        console.log(`[Realtime] ${table} data changed`);
        queryClient.invalidateQueries({ queryKey: [table, effectiveSchoolId] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
      },
    });

    return unsubscribe;
  }, [table, effectiveSchoolId, queryClient]);
}

/**
 * Check if tab is visible (pause updates when hidden)
 */
export function useTabVisibility() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return isVisible;
}

/**
 * Smart refetch interval (only when tab is visible)
 * Use as fallback when realtime is not available
 */
export function useSmartRefetchInterval(baseInterval: number = 60000) {
  const isVisible = useTabVisibility();
  
  // Only refetch when tab is visible
  // Return false to disable polling when hidden
  return isVisible ? baseInterval : false;
}
