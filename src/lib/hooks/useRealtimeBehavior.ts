'use client';

/**
 * Real-Time Behavior Subscriptions
 * 
 * Provides live updates for behavior records using Supabase real-time subscriptions.
 * Automatically syncs with React Query cache for seamless integration.
 */

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { behaviorKeys } from './useBehaviorMutations';
import type { Database } from '@/types/database.types';

type BehaviorRecord = Database['public']['Tables']['behavior_records']['Row'];

export interface UseRealtimeBehaviorOptions {
  schoolId: string;
  enabled?: boolean;
  onInsert?: (behavior: BehaviorRecord) => void;
  onUpdate?: (behavior: BehaviorRecord) => void;
  onDelete?: (behaviorId: string) => void;
}

export interface UseRealtimeUrgentBehaviorOptions {
  schoolId: string;
  enabled?: boolean;
  onUrgent?: (behavior: BehaviorRecord) => void;
}

export interface UseRealtimePositiveBehaviorOptions {
  schoolId: string;
  enabled?: boolean;
  onPositive?: (behavior: BehaviorRecord) => void;
}

/**
 * Subscribe to real-time behavior record updates
 * 
 * Features:
 * - Automatic cache synchronization
 * - Filtered by school ID
 * - Custom event callbacks
 * - Automatic cleanup on unmount
 * 
 * @example
 * ```tsx
 * useRealtimeBehavior({
 *   schoolId: 'school-uuid',
 *   onInsert: (behavior) => console.log('New behavior:', behavior),
 *   onUpdate: (behavior) => console.log('Updated behavior:', behavior),
 * });
 * ```
 */
export function useRealtimeBehavior({
  schoolId,
  enabled = true,
  onInsert,
  onUpdate,
  onDelete,
}: UseRealtimeBehaviorOptions) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !schoolId) return;

    const channel = supabase
      .channel(`behavior-records-${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'behavior_records',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const newBehavior = payload.new as BehaviorRecord;
          
          // Update cache
          queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
          
          // Call custom callback
          if (onInsert) {
            onInsert(newBehavior);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'behavior_records',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const updatedBehavior = payload.new as BehaviorRecord;
          
          // Update cache
          queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
          
          // Update specific behavior in cache
          queryClient.setQueryData(
            behaviorKeys.detail(updatedBehavior.id),
            updatedBehavior
          );
          
          // Call custom callback
          if (onUpdate) {
            onUpdate(updatedBehavior);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'behavior_records',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const deletedBehavior = payload.old as BehaviorRecord;
          
          // Update cache
          queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
          
          // Call custom callback
          if (onDelete) {
            onDelete(deletedBehavior.id);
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
 * Subscribe to student-specific behavior records
 */
export function useRealtimeStudentBehavior({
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
      .channel(`student-behavior-${studentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'behavior_records',
          filter: `student_id=eq.${studentId}`,
        },
        () => {
          queryClient.invalidateQueries({ 
            queryKey: behaviorKeys.student(studentId) 
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId, enabled, queryClient, supabase]);
}

/**
 * Subscribe to high-priority behavior incidents (urgent/high severity negative behaviors)
 */
export function useRealtimeUrgentBehavior({
  schoolId,
  enabled = true,
  onUrgent,
}: UseRealtimeUrgentBehaviorOptions) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !schoolId) return;

    const channel = supabase
      .channel(`urgent-behavior-${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'behavior_records',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const behavior = payload.new as BehaviorRecord;
          
          // Check if urgent or high severity negative behavior
          if (
            behavior.behavior_type === 'negative' &&
            (behavior.severity === 'urgent' || behavior.severity === 'high')
          ) {
            queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
            
            if (onUrgent) {
              onUrgent(behavior);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, enabled, queryClient, supabase, onUrgent]);
}

/**
 * Subscribe to positive behavior records (for recognition/rewards)
 */
export function useRealtimePositiveBehavior({
  schoolId,
  enabled = true,
  onPositive,
}: UseRealtimePositiveBehaviorOptions) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  useEffect(() => {
    if (!enabled || !schoolId) return;

    const channel = supabase
      .channel(`positive-behavior-${schoolId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'behavior_records',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const behavior = payload.new as BehaviorRecord;
          
          // Check if positive behavior
          if (behavior.behavior_type === 'positive') {
            queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
            
            if (onPositive) {
              onPositive(behavior);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId, enabled, queryClient, supabase, onPositive]);
}
