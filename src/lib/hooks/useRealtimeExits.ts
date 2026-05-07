'use client';

/**
 * Real-Time Exit Subscriptions
 * 
 * Provides live updates for exit requests using Supabase real-time subscriptions.
 * Automatically syncs with React Query cache for seamless integration.
 */

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { exitKeys } from './useExitMutations';
import type { Database } from '@/types/database.types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];

export interface UseRealtimeExitsOptions {
  schoolId: string;
  enabled?: boolean;
  onInsert?: (exit: ExitRequest) => void;
  onUpdate?: (exit: ExitRequest) => void;
  onDelete?: (exitId: string) => void;
}

export interface UseRealtimeOverdueExitsOptions {
  schoolId: string;
  enabled?: boolean;
  onOverdue?: (exit: ExitRequest) => void;
}

/**
 * Subscribe to real-time exit request updates
 * 
 * Features:
 * - Automatic cache synchronization
 * - Filtered by school ID
 * - Custom event callbacks
 * - Automatic cleanup on unmount
 * 
 * @example
 * ```tsx
 * useRealtimeExits({
 *   schoolId: 'school-uuid',
 *   onInsert: (exit) => console.log('New exit:', exit),
 *   onUpdate: (exit) => console.log('Updated exit:', exit),
 * });
 * ```
 */
export function useRealtimeExits({
  schoolId,
  enabled = true,
  onInsert,
  onUpdate,
  onDelete,
}: UseRealtimeExitsOptions) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !schoolId) return;

    const channel = supabase
      .channel(`exit-requests-${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const newExit = payload.new as ExitRequest;
          
          // Update cache
          queryClient.invalidateQueries({ queryKey: exitKeys.all });
          queryClient.invalidateQueries({ queryKey: exitKeys.active() });
          
          // Call custom callback
          if (onInsert) {
            onInsert(newExit);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const updatedExit = payload.new as ExitRequest;
          
          // Update cache
          queryClient.invalidateQueries({ queryKey: exitKeys.all });
          queryClient.invalidateQueries({ queryKey: exitKeys.active() });
          queryClient.invalidateQueries({ queryKey: exitKeys.overdue() });
          
          // Update specific exit in cache
          queryClient.setQueryData(
            exitKeys.detail(updatedExit.id),
            updatedExit
          );
          
          // Call custom callback
          if (onUpdate) {
            onUpdate(updatedExit);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const deletedExit = payload.old as ExitRequest;
          
          // Update cache
          queryClient.invalidateQueries({ queryKey: exitKeys.all });
          
          // Call custom callback
          if (onDelete) {
            onDelete(deletedExit.id);
          }
        }
      )
      .subscribe();

    // Cleanup on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, enabled, queryClient, supabase, onInsert, onUpdate, onDelete]);
}

/**
 * Subscribe to active exits only (approved, outside, overdue)
 */
export function useRealtimeActiveExits({
  schoolId,
  enabled = true,
}: {
  schoolId: string;
  enabled?: boolean;
}) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !schoolId) return;

    const channel = supabase
      .channel(`active-exits-${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const exit = (payload.new || payload.old) as ExitRequest;
          
          // Only invalidate if status is active
          const activeStatuses = ['approved', 'outside', 'overdue'];
          if (activeStatuses.includes(exit.status)) {
            queryClient.invalidateQueries({ queryKey: exitKeys.active() });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, enabled, queryClient, supabase]);
}

/**
 * Subscribe to overdue exits
 */
export function useRealtimeOverdueExits({
  schoolId,
  enabled = true,
  onOverdue,
}: UseRealtimeOverdueExitsOptions) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !schoolId) return;

    const channel = supabase
      .channel(`overdue-exits-${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const exit = payload.new as ExitRequest;
          
          // Check if status changed to overdue
          if (exit.status === 'overdue') {
            queryClient.invalidateQueries({ queryKey: exitKeys.overdue() });
            
            if (onOverdue) {
              onOverdue(exit);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, enabled, queryClient, supabase, onOverdue]);
}

/**
 * Subscribe to student-specific exits
 */
export function useRealtimeStudentExits({
  studentId,
  enabled = true,
}: {
  studentId: string;
  enabled?: boolean;
}) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !studentId) return;

    const channel = supabase
      .channel(`student-exits-${studentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
          filter: `student_id=eq.${studentId}`,
        },
        () => {
          queryClient.invalidateQueries({ 
            queryKey: exitKeys.student(studentId) 
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId, enabled, queryClient, supabase]);
}
