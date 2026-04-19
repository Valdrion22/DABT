/**
 * Optimized Exits Data Layer
 * Uses multi-layer caching to minimize Supabase requests
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { queryKeys, optimisticUpdate, invalidateRelatedQueries } from '@/lib/cache/react-query';
import { getCachedMany, setCachedMany } from '@/lib/cache/manager';
import { CACHE_CONFIG } from '@/lib/cache/config';

export interface ExitRequest {
  id: string;
  school_id: number;
  student_id: number;
  teacher_id: number;
  destination_id: number;
  exit_type: string;
  reason: string;
  notes: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'returned';
  requested_at: string;
  approved_at: string | null;
  exited_at: string | null;
  returned_at: string | null;
  student_name_ar?: string;
  student_name_en?: string;
  student_grade?: number;
  student_section?: string;
  teacher_name_ar?: string;
  teacher_name_en?: string;
  destination_name_ar?: string;
  destination_name_en?: string;
}

export interface ExitDestination {
  id: number;
  school_id: number;
  name_ar: string;
  name_en: string;
  category: string;
  requires_approval: boolean;
  active: boolean;
}

/**
 * Get exit requests with aggressive caching
 */
export function useExitRequests(status?: string) {
  return useQuery<ExitRequest[]>({
    queryKey: queryKeys.exits.list(getSchoolId(), status),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');

      // Try cache first for pending exits
      if (status === 'pending') {
        const cached = await getCachedMany<ExitRequest>(
          'exits',
          'by-status',
          'pending',
          { ttl: CACHE_CONFIG.TTL.DYNAMIC }
        );

        if (cached) {
          return cached;
        }
      }
      
      let query = supabase
        .from('exit_requests')
        .select('*, students(*), teachers(*), exit_destinations(*)')
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }
      
      const { data, error } = await query;
      if (error) throw error;

      // Cache pending exits
      if (status === 'pending' && data) {
        await setCachedMany('exits', data, 'by-status', 'pending', {
          ttl: CACHE_CONFIG.TTL.DYNAMIC,
        });
      }
      
      return data || [];
    },
    staleTime: CACHE_CONFIG.STALE_TIME.DYNAMIC,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

/**
 * Get single exit request
 */
export function useExitRequest(exitId: string) {
  return useQuery<ExitRequest>({
    queryKey: queryKeys.exits.detail(exitId),
    queryFn: async () => {
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from('exit_requests')
        .select('*, students(*), teachers(*), exit_destinations(*)')
        .eq('id', exitId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!exitId,
    staleTime: CACHE_CONFIG.STALE_TIME.DYNAMIC,
  });
}

/**
 * Get exit destinations with static caching
 */
export function useExitDestinations() {
  return useQuery({
    queryKey: queryKeys.exits.destinations(getSchoolId()),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');

      // Try cache first (destinations rarely change)
      const cached = await getCachedMany<ExitDestination>(
        'static',
        'type',
        'destinations',
        { ttl: CACHE_CONFIG.TTL.STATIC }
      );

      if (cached) {
        return cached;
      }
      
      const { data, error } = await supabase
        .from('exit_destinations')
        .select('*')
        .eq('school_id', schoolId)
        .eq('active', true)
        .order('name_ar');
      
      if (error) throw error;

      // Cache for long time
      if (data) {
        await setCachedMany('static', data, 'type', 'destinations', {
          ttl: CACHE_CONFIG.TTL.STATIC,
        });
      }
      
      return data || [];
    },
    staleTime: CACHE_CONFIG.STALE_TIME.STATIC,
  });
}

/**
 * Get student exit history
 */
export function useStudentExits(studentId: number) {
  return useQuery({
    queryKey: queryKeys.exits.student(studentId),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('exit_requests')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!studentId,
    staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
  });
}

/**
 * Create exit request with optimistic update
 */
export function useCreateExitRequest() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (exitRequest: Partial<ExitRequest>) => {
      const supabase = createClient();
      const result = await (supabase
        .from('exit_requests') as any)
        .insert(exitRequest)
        .select()
        .single();
      
      const { data, error } = result as { data: any; error: any };
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      const schoolId = getSchoolId();
      invalidateRelatedQueries(queryClient, 'exit', schoolId);
    },
  });
}

/**
 * Update exit status with optimistic update
 */
export function useUpdateExitStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const supabase = createClient();
      const result = await (supabase
        .from('exit_requests') as any)
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      
      const { data, error } = result as { data: any; error: any };
      if (error) throw error;
      return data;
    },
    onMutate: async ({ id, status }) => {
      // Optimistic update
      const rollback = optimisticUpdate<ExitRequest>(
        queryClient,
        queryKeys.exits.detail(id),
        (old) => (old ? { ...old, status: status as any } : old as ExitRequest)
      );

      return { rollback };
    },
    onError: (_error, _variables, context) => {
      context?.rollback();
    },
    onSuccess: () => {
      const schoolId = getSchoolId();
      invalidateRelatedQueries(queryClient, 'exit', schoolId);
    },
  });
}

// Helper to get school ID
function getSchoolId(): string {
  return 'default';
}
