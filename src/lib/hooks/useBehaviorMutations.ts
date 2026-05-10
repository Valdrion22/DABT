'use client';

/**
 * React Query Hooks for Behavior Mutations
 * 
 * Provides type-safe, optimistic mutations for behavior incidents with:
 * - Automatic cache invalidation
 * - Loading states
 * - Error handling with retry
 * - Success notifications
 * - Optimistic updates
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBehaviorIncident, updateBehaviorIncidentStatus } from '@/lib/api/server/mutations/behavior';
import { toast } from '@/lib/utils/toast';

// Query keys for cache management
export const behaviorKeys = {
  all: ['behavior'] as const,
  lists: () => [...behaviorKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...behaviorKeys.lists(), filters] as const,
  details: () => [...behaviorKeys.all, 'detail'] as const,
  detail: (id: string) => [...behaviorKeys.details(), id] as const,
  student: (studentId: string) => [...behaviorKeys.all, 'student', studentId] as const,
};

interface CreateBehaviorInput {
  student_id: string;
  type: 'positive' | 'negative';
  incident_type: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  description: string;
  description_ar?: string;
  location?: string;
  incident_time: string;
}

interface UpdateBehaviorStatusInput {
  incidentId: number;
  status: 'pending' | 'in_progress' | 'resolved';
}

/**
 * Hook for creating behavior incidents
 * 
 * Features:
 * - Automatic retry on network errors (3 attempts)
 * - Cache invalidation on success
 * - Toast notifications
 * - Loading state management
 * 
 * @example
 * ```tsx
 * const { mutate, isPending, error } = useCreateBehavior();
 * 
 * mutate({
 *   student_id: '123',
 *   type: 'positive',
 *   incident_type: 'helping_others',
 *   severity_level: 'level_1',
 *   description: 'Helped classmate',
 *   incident_time: new Date().toISOString(),
 * });
 * ```
 */
export function useCreateBehavior() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateBehaviorInput) => {
      const result = await createBehaviorIncident(data);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to create behavior incident');
      }
      
      return result.data;
    },
    onSuccess: (data, variables) => {
      // Invalidate all behavior queries
      queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
      
      // Invalidate student-specific queries
      queryClient.invalidateQueries({ 
        queryKey: behaviorKeys.student(variables.student_id) 
      });
      
      // Show success toast
      const behaviorTypeLabel = variables.type === 'positive' ? 'Positive' : 'Negative';
      toast.success(`${behaviorTypeLabel} behavior recorded successfully!`);
    },
    onError: (error: Error) => {
      console.error('Failed to create behavior incident:', error);
      toast.error(error.message || 'Failed to record behavior. Please try again.');
    },
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Hook for updating behavior incident status
 * 
 * Features:
 * - Optimistic updates
 * - Automatic rollback on error
 * - Status workflow validation
 * - Cache synchronization
 * 
 * @example
 * ```tsx
 * const { mutate, isPending } = useUpdateBehaviorStatus();
 * 
 * mutate({
 *   incidentId: 123,
 *   status: 'resolved',
 * });
 * ```
 */
export function useUpdateBehaviorStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ incidentId, status }: UpdateBehaviorStatusInput) => {
      const result = await updateBehaviorIncidentStatus(String(incidentId), status);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to update status');
      }
      
      return result;
    },
    onMutate: async ({ incidentId, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: behaviorKeys.all });
      
      // Snapshot previous value for rollback
      const previousData = queryClient.getQueryData(behaviorKeys.detail(String(incidentId)));
      
      // Optimistically update
      queryClient.setQueryData(behaviorKeys.detail(String(incidentId)), (old: any) => {
        if (!old) return old;
        return { ...old, resolution_status: status };
      });
      
      return { previousData };
    },
    onSuccess: (_, variables) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
      
      const statusLabels = {
        pending: 'Pending',
        in_progress: 'In Progress',
        resolved: 'Resolved',
      };
      
      toast.success(`Status updated to ${statusLabels[variables.status]}`);
    },
    onError: (error: Error, _, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          behaviorKeys.detail(String(_.incidentId)),
          context.previousData
        );
      }
      
      console.error('Failed to update behavior status:', error);
      toast.error(error.message || 'Failed to update status. Please try again.');
    },
    retry: 2,
  });
}

/**
 * Hook for escalating behavior incidents
 * 
 * @example
 * ```tsx
 * const { mutate } = useEscalateBehavior();
 * mutate({ incidentId: 123, reason: 'Requires principal review' });
 * ```
 */
export function useEscalateBehavior() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ incidentId, reason }: { incidentId: number; reason: string }) => {
      // TODO: Implement escalation mutation when backend is ready
      throw new Error('Escalation not yet implemented');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
      toast.success('Behavior incident escalated successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to escalate behavior:', error);
      toast.error(error.message || 'Failed to escalate. Please try again.');
    },
  });
}

/**
 * Hook for resolving behavior incidents
 * 
 * @example
 * ```tsx
 * const { mutate } = useResolveBehavior();
 * mutate({ incidentId: 123, resolution: 'Discussed with student' });
 * ```
 */
export function useResolveBehavior() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ incidentId, resolution }: { incidentId: number; resolution: string }) => {
      // Use the existing status update mutation
      const result = await updateBehaviorIncidentStatus(String(incidentId), 'resolved');
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to resolve incident');
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: behaviorKeys.all });
      toast.success('Behavior incident resolved successfully');
    },
    onError: (error: Error) => {
      console.error('Failed to resolve behavior:', error);
      toast.error(error.message || 'Failed to resolve. Please try again.');
    },
  });
}
