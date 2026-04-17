/**
 * Behavior Data Layer
 * React Query hooks for behavior incidents
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';

// Types matching Supabase schema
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
 * Get incident queue with proper typing
 */
export function useIncidentQueue(statusFilter?: string[]) {
  return useQuery<IncidentQueueItem[]>({
    queryKey: ['incidents', 'queue', statusFilter],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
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
      
      return data;
    },
    staleTime: 10000, // 10 seconds
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

/**
 * Get single incident with proper typing
 */
export function useIncident(incidentId: string) {
  return useQuery<IncidentQueueItem>({
    queryKey: ['incidents', incidentId],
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
    staleTime: 30000,
  });
}

/**
 * Get student behavior summary
 */
export function useStudentBehavior(studentId: number) {
  return useQuery({
    queryKey: ['behavior', 'student', studentId],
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
    staleTime: 60000,
  });
}

/**
 * Get incident types
 */
export function useIncidentTypes() {
  return useQuery({
    queryKey: ['incidents', 'types'],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('incident_types')
        .select('*')
        .eq('school_id', schoolId)
        .eq('active', true)
        .order('severity_level')
        .order('name_en');
      
      if (error) throw error;
      return data;
    },
    staleTime: 300000, // 5 minutes (rarely changes)
  });
}
