/**
 * Optimized Behavior Data Layer
 * Uses multi-layer caching to minimize Supabase requests
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { queryKeys, optimisticUpdate, invalidateRelatedQueries } from '@/lib/cache/react-query';
import { getCachedMany, setCachedMany } from '@/lib/cache/manager';
import { CACHE_CONFIG } from '@/lib/cache/config';

export interface IncidentQueueItem {
  id: string;
  school_id: number;
  student_id: number;
  teacher_id: number;
  incident_type: string;
  reason: string;
  description: string | null;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  status: string;
  requested_at: string;
  arrived_at: string | null;
  reviewed_at: string | null;
  resolved_at: string | null;
  student_name_ar?: string;
  student_name_en?: string;
  student_grade?: number;
  student_section?: string;
  teacher_name_ar?: string;
  teacher_name_en?: string;
}

export interface StudentBehaviorSummary {
  id: string;
  student_id: number;
  school_id: number;
  total_incidents: number;
  level_1_count: number;
  level_2_count: number;
  level_3_count: number;
  last_incident_at: string | null;
  last_30_days_count: number;
  risk_score: number;
}

export interface IncidentType {
  id: string;
  school_id: number;
  name_en: string;
  name_ar: string;
  category: string;
  severity_level: 'level_1' | 'level_2' | 'level_3';
  active: boolean;
}

/**
 * Get incident queue with aggressive caching
 */
export function useIncidentQueue(statusFilter?: string[]) {
  return useQuery<IncidentQueueItem[]>({
    queryKey: queryKeys.behavior.queue(getSchoolId(), statusFilter),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');

      // Try cache first for pending incidents
      if (!statusFilter || (statusFilter.length === 1 && statusFilter[0] === 'pending')) {
        const cached = await getCachedMany<IncidentQueueItem>(
          'incidents',
          'by-status',
          'pending',
          { ttl: CACHE_CONFIG.TTL.DYNAMIC }
        );

        if (cached) {
          return cached;
        }
      }
      
      let query = supabase
        .from('incident_queue_with_students')
        .select('*')
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false });
      
      if (statusFilter && statusFilter.length > 0) {
        query = query.in('status', statusFilter);
      }
      
      const { data, error } = await query;
      if (error) throw error;

      // Cache pending incidents
      if (!statusFilter || (statusFilter.length === 1 && statusFilter[0] === 'pending')) {
        if (data) {
          await setCachedMany('incidents', data, 'by-status', 'pending', {
            ttl: CACHE_CONFIG.TTL.DYNAMIC,
          });
        }
      }
      
      return data || [];
    },
    staleTime: CACHE_CONFIG.STALE_TIME.DYNAMIC,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
  });
}

/**
 * Get single incident
 */
export function useIncident(incidentId: string) {
  return useQuery<IncidentQueueItem>({
    queryKey: queryKeys.behavior.detail(incidentId),
    queryFn: async () => {
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from('incident_queue_with_students')
        .select('*')
        .eq('id', incidentId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!incidentId,
    staleTime: CACHE_CONFIG.STALE_TIME.DYNAMIC,
  });
}

/**
 * Get student behavior summary
 */
export function useStudentBehavior(studentId: number) {
  return useQuery({
    queryKey: queryKeys.behavior.student(studentId),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('student_behavior_summary')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    },
    enabled: !!studentId,
    staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
  });
}

/**
 * Get incident types with static caching
 */
export function useIncidentTypes() {
  return useQuery({
    queryKey: queryKeys.behavior.types(getSchoolId()),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');

      // Try cache first (incident types rarely change)
      const cached = await getCachedMany<IncidentType>(
        'static',
        'type',
        'incident-types',
        { ttl: CACHE_CONFIG.TTL.STATIC }
      );

      if (cached) {
        return cached;
      }
      
      const { data, error } = await supabase
        .from('incident_types')
        .select('*')
        .eq('school_id', schoolId)
        .eq('active', true)
        .order('severity_level')
        .order('name_en');
      
      if (error) throw error;

      // Cache for long time
      if (data) {
        await setCachedMany('static', data, 'type', 'incident-types', {
          ttl: CACHE_CONFIG.TTL.STATIC,
        });
      }
      
      return data || [];
    },
    staleTime: CACHE_CONFIG.STALE_TIME.STATIC,
  });
}

/**
 * Create behavior incident with optimistic update
 */
export function useCreateIncident() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (incident: Partial<IncidentQueueItem>) => {
      const supabase = createClient();
      const result = await (supabase
        .from('behavior_incidents') as any)
        .insert(incident)
        .select()
        .single();
      
      const { data, error } = result as { data: any; error: any };
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      const schoolId = getSchoolId();
      invalidateRelatedQueries(queryClient, 'behavior', schoolId);
    },
  });
}

/**
 * Update incident status with optimistic update
 */
export function useUpdateIncidentStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const supabase = createClient();
      const result = await (supabase
        .from('behavior_incidents') as any)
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
      const rollback = optimisticUpdate<IncidentQueueItem>(
        queryClient,
        queryKeys.behavior.detail(id),
        (old) => (old ? { ...old, status } : old as IncidentQueueItem)
      );

      return { rollback };
    },
    onError: (_error, _variables, context) => {
      context?.rollback();
    },
    onSuccess: () => {
      const schoolId = getSchoolId();
      invalidateRelatedQueries(queryClient, 'behavior', schoolId);
    },
  });
}

// Helper to get school ID
function getSchoolId(): string {
  return 'default';
}
