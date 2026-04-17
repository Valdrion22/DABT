'use client';

/**
 * Real-time Stats Hook
 * Subscribes to relevant tables for live dashboard stats updates
 * 
 * OPTIMIZED: Creates client once, subscribes once, cleans up properly
 * FIXED: Prevents subscription loops and unnecessary re-renders
 */

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useRealtimeStats(initialStats: any) {
  const [stats, setStats] = useState(initialStats);
  const subscriptionsRef = useRef<any[]>([]);
  const isSubscribedRef = useRef(false);

  useEffect(() => {
    // Prevent duplicate subscriptions in development (React Strict Mode)
    if (isSubscribedRef.current) {
      return;
    }
    
    isSubscribedRef.current = true;
    const supabase = createClient();
    // Subscribe to attendance logs for live attendance updates
    const attendanceChannel = supabase
      .channel('stats_attendance')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'attendance_logs',
        },
        () => {
          // Increment students marked
          setStats((prev: any) => ({
            ...prev,
            studentsMarked: (prev.studentsMarked || 0) + 1,
            attendanceRate: Math.round(
              (((prev.studentsMarked || 0) + 1) / (prev.totalStudents || 1)) * 100
            ),
          }));
        }
      )
      .subscribe();

    // Subscribe to behavior incidents (INSERT only, not *)
    const behaviorChannel = supabase
      .channel('stats_behavior')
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
            pendingIncidents: (prev.pendingIncidents || 0) + 1,
          }));
        }
      )
      .subscribe();

    // Subscribe to exit requests (specific events, not *)
    const exitsChannel = supabase
      .channel('stats_exits')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'exit_requests',
        },
        (payload: any) => {
          if (payload.new.status === 'pending') {
            setStats((prev: any) => ({
              ...prev,
              pendingExits: (prev.pendingExits || 0) + 1,
            }));
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'exit_requests',
        },
        (payload: any) => {
          if (
            payload.old.status === 'pending' &&
            payload.new.status !== 'pending'
          ) {
            setStats((prev: any) => ({
              ...prev,
              pendingExits: Math.max(0, (prev.pendingExits || 0) - 1),
            }));
          }
        }
      )
      .subscribe();

    // Store subscriptions for cleanup
    subscriptionsRef.current = [attendanceChannel, behaviorChannel, exitsChannel];

    // Cleanup function - remove channels on unmount
    return () => {
      isSubscribedRef.current = false;
      subscriptionsRef.current.forEach(channel => {
        supabase.removeChannel(channel);
      });
      subscriptionsRef.current = [];
    };
  }, []); // Empty deps - only subscribe once

  return stats;
}
