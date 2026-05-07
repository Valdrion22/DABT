'use client';

/**
 * React Query Hooks for Exit Request Mutations
 * 
 * Provides type-safe, optimistic mutations for exit requests with:
 * - Automatic cache invalidation
 * - Loading states
 * - Error handling with retry
 * - Success notifications
 * - Optimistic updates
 * - Real-time synchronization
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  createExitRequest, 
  markExitReturned, 
  markExitReturnedByQR,
  approveExit,
  rejectExit,
} from '@/lib/api/server/mutations/exits';
import { toast } from '@/lib/utils/toast';

// Query keys for cache management
export const exitKeys = {
  all: ['exits'] as const,
  lists: () => [...exitKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...exitKeys.lists(), filters] as const,
  details: () => [...exitKeys.all, 'detail'] as const,
  detail: (id: string) => [...exitKeys.details(), id] as const,
  student: (studentId: string) => [...exitKeys.all, 'student', studentId] as const,
  active: () => [...exitKeys.all, 'active'] as const,
  overdue: () => [...exitKeys.all, 'overdue'] as const,
};

interface CreateExitInput {
  studentId: string;
  reason: string;
  destinationId?: string | null;
  durationMinutes?: number;
}

interface MarkReturnedInput {
  exitId: string;
  verificationMethod?: 'qr_scan' | 'manual_button';
}

interface MarkReturnedByQRInput {
  studentQRData: string;
  expectedExitId?: string;
}

interface ApproveExitInput {
  exitId: number;
}

interface RejectExitInput {
  exitId: number;
}

/**
 * Hook for creating exit requests
 * 
 * Features:
 * - Automatic retry on network errors (3 attempts)
 * - Cache invalidation on success
 * - Toast notifications
 * - Loading state management
 * - Health card validation
 * - School hours validation
 * 
 * @example
 * ```tsx
 * const { mutate, isPending, error } = useCreateExit();
 * 
 * mutate({
 *   studentId: '123',
 *   reason: 'Medical appointment',
 *   destinationId: 'clinic-uuid',
 *   durationMinutes: 30,
 * });
 * ```
 */
export function useCreateExit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentId, reason, destinationId, durationMinutes = 15 }: CreateExitInput) => {
      const result = await createExitRequest(
        studentId,
        reason,
        destinationId || null,
        durationMinutes
      );
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to create exit request');
      }
      
      return result.data;
    },
    onSuccess: (data, variables) => {
      // Invalidate all exit queries
      queryClient.invalidateQueries({ queryKey: exitKeys.all });
      
      // Invalidate student-specific queries
      queryClient.invalidateQueries({ 
        queryKey: exitKeys.student(variables.studentId) 
      });
      
      // Invalidate active exits
      queryClient.invalidateQueries({ queryKey: exitKeys.active() });
      
      // Show success toast
      toast.success('Exit request created successfully!');
    },
    onError: (error: Error) => {
      console.error('Failed to create exit request:', error);
      
      // Provide user-friendly error messages
      const errorMessage = error.message;
      
      if (errorMessage.includes('already has an active exit')) {
        toast.error('Student already has an active exit request');
      } else if (errorMessage.includes('school hours')) {
        toast.error(errorMessage);
      } else if (errorMessage.includes('Rate limit')) {
        toast.error('Too many requests. Please wait a moment.');
      } else {
        toast.error('Failed to create exit request. Please try again.');
      }
    },
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Hook for marking student as returned
 * 
 * Features:
 * - Optimistic updates
 * - Automatic rollback on error
 * - Random verification checks
 * - Duration calculation
 * 
 * @example
 * ```tsx
 * const { mutate, isPending } = useMarkReturned();
 * 
 * mutate({
 *   exitId: 'exit-uuid',
 *   verificationMethod: 'manual_button',
 * });
 * ```
 */
export function useMarkReturned() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ exitId, verificationMethod = 'manual_button' }: MarkReturnedInput) => {
      const result = await markExitReturned(exitId, verificationMethod);
      
      if (!result.success) {
        // Special handling for SCAN_REQUIRED error
        if (result.error === 'SCAN_REQUIRED') {
          throw new Error('SCAN_REQUIRED');
        }
        throw new Error(result.error || 'Failed to mark return');
      }
      
      return result;
    },
    onMutate: async ({ exitId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: exitKeys.all });
      
      // Snapshot previous value for rollback
      const previousData = queryClient.getQueryData(exitKeys.detail(exitId));
      
      // Optimistically update
      queryClient.setQueryData(exitKeys.detail(exitId), (old: any) => {
        if (!old) return old;
        return { 
          ...old, 
          status: 'returned',
          returned_at: new Date().toISOString(),
        };
      });
      
      return { previousData };
    },
    onSuccess: (result) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: exitKeys.all });
      queryClient.invalidateQueries({ queryKey: exitKeys.active() });
      queryClient.invalidateQueries({ queryKey: exitKeys.overdue() });
      
      if (result.actualDurationMinutes) {
        toast.success(`Student returned successfully (${result.actualDurationMinutes} minutes)`);
      } else {
        toast.success('Student marked as returned');
      }
    },
    onError: (error: Error, variables, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          exitKeys.detail(variables.exitId),
          context.previousData
        );
      }
      
      // Special handling for scan required
      if (error.message === 'SCAN_REQUIRED') {
        toast.error('Random verification check - please scan student QR code', {
          duration: 5000,
        });
      } else {
        console.error('Failed to mark return:', error);
        toast.error(error.message || 'Failed to mark return. Please try again.');
      }
    },
    retry: 2,
  });
}

/**
 * Hook for marking return via QR scan
 * 
 * @example
 * ```tsx
 * const { mutate } = useMarkReturnedByQR();
 * 
 * mutate({
 *   studentQRData: 'STUDENT:123',
 *   expectedExitId: 'exit-uuid',
 * });
 * ```
 */
export function useMarkReturnedByQR() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentQRData, expectedExitId }: MarkReturnedByQRInput) => {
      const result = await markExitReturnedByQR(studentQRData, expectedExitId);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to mark return via QR');
      }
      
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: exitKeys.all });
      queryClient.invalidateQueries({ queryKey: exitKeys.active() });
      queryClient.invalidateQueries({ queryKey: exitKeys.overdue() });
      
      if (result.actualDurationMinutes) {
        toast.success(`Student returned via QR scan (${result.actualDurationMinutes} minutes)`);
      } else {
        toast.success('Student returned via QR scan');
      }
    },
    onError: (error: Error) => {
      console.error('Failed to mark return via QR:', error);
      toast.error(error.message || 'Failed to scan QR code. Please try again.');
    },
  });
}

/**
 * Hook for approving exit requests (Attendance Officer)
 * 
 * @example
 * ```tsx
 * const { mutate } = useApproveExit();
 * mutate({ exitId: 123 });
 * ```
 */
export function useApproveExit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ exitId }: ApproveExitInput) => {
      const result = await approveExit(exitId);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to approve exit');
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exitKeys.all });
      toast.success('Exit request approved');
    },
    onError: (error: Error) => {
      console.error('Failed to approve exit:', error);
      toast.error(error.message || 'Failed to approve exit. Please try again.');
    },
  });
}

/**
 * Hook for rejecting exit requests (Attendance Officer)
 * 
 * @example
 * ```tsx
 * const { mutate } = useRejectExit();
 * mutate({ exitId: 123 });
 * ```
 */
export function useRejectExit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ exitId }: RejectExitInput) => {
      const result = await rejectExit(exitId);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to reject exit');
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exitKeys.all });
      toast.success('Exit request rejected');
    },
    onError: (error: Error) => {
      console.error('Failed to reject exit:', error);
      toast.error(error.message || 'Failed to reject exit. Please try again.');
    },
  });
}

/**
 * Hook for batch creating exit requests
 * 
 * @example
 * ```tsx
 * const { mutate } = useBatchCreateExits();
 * 
 * mutate({
 *   exits: [
 *     { studentId: '1', reason: 'Clinic', destinationId: 'clinic' },
 *     { studentId: '2', reason: 'Office', destinationId: 'office' },
 *   ]
 * });
 * ```
 */
export function useBatchCreateExits() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ exits }: { exits: CreateExitInput[] }) => {
      const results = await Promise.allSettled(
        exits.map(exit => 
          createExitRequest(
            exit.studentId,
            exit.reason,
            exit.destinationId || null,
            exit.durationMinutes || 15
          )
        )
      );
      
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      
      return { successful, failed, total: exits.length };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: exitKeys.all });
      queryClient.invalidateQueries({ queryKey: exitKeys.active() });
      
      if (result.failed === 0) {
        toast.success(`All ${result.successful} exit requests created successfully!`);
      } else {
        toast.warning(`${result.successful} succeeded, ${result.failed} failed`);
      }
    },
    onError: (error: Error) => {
      console.error('Failed to create batch exits:', error);
      toast.error('Failed to create exit requests. Please try again.');
    },
  });
}
