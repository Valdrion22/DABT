/**
 * Exit Passes Data Layer
 * React Query hooks for exit pass operations
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';

/**
 * Get exit passes with filters
 */
export function useExitPasses(filters?: {
  studentId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: ['exits', filters],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      let query = supabase
        .from('exit_passes')
        .select(`
          *,
          students (
            id,
            full_name_ar,
            full_name_en,
            grade,
            section
          ),
          destinations (
            name_en,
            name_ar
          )
        `)
        .eq('school_id', schoolId);
      
      if (filters?.studentId) query = query.eq('student_id', filters.studentId);
      if (filters?.status) query = query.eq('status', filters.status);
      if (filters?.startDate) query = query.gte('requested_at', filters.startDate);
      if (filters?.endDate) query = query.lte('requested_at', filters.endDate);
      
      const { data, error } = await query.order('requested_at', { ascending: false });
      if (error) throw error;
      
      return data;
    },
    staleTime: 30000,
  });
}

/**
 * Get today's exits
 */
export function useTodayExits() {
  const today = new Date().toISOString().split('T')[0];
  
  return useQuery({
    queryKey: ['exits', 'today'],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('exit_passes')
        .select(`
          *,
          students (
            id,
            full_name_ar,
            full_name_en,
            grade,
            section
          ),
          destinations (
            name_en,
            name_ar
          )
        `)
        .eq('school_id', schoolId)
        .gte('requested_at', `${today}T00:00:00`)
        .lte('requested_at', `${today}T23:59:59`)
        .order('requested_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    staleTime: 10000,
    refetchInterval: 30000,
  });
}

/**
 * Get student exit history
 */
export function useStudentExits(studentId: number, days: number = 30) {
  return useQuery({
    queryKey: ['exits', 'student', studentId, days],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      
      const { data, error } = await supabase
        .from('exit_passes')
        .select(`
          *,
          destinations (
            name_en,
            name_ar
          )
        `)
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .gte('requested_at', startDate.toISOString())
        .order('requested_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
    staleTime: 60000,
  });
}
