/**
 * Optimized Student Data Layer
 * Uses multi-layer caching to minimize Supabase requests
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { updateStudent as updateStudentAction } from '@/lib/mutations/students';
import { queryKeys, optimisticUpdate } from '@/lib/cache/react-query';
import { getCachedMany, setCachedMany } from '@/lib/cache/manager';
import { CACHE_CONFIG } from '@/lib/cache/config';

export interface Student {
  id: number;
  school_id: number;
  student_id_number: string;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
  parent_phone: string | null;
  parent_email: string | null;
  risk_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentFilters {
  grade?: string;
  section?: string;
  search?: string;
  active?: boolean;
}

/**
 * Get all students with aggressive caching
 */
export function useStudents(filters?: StudentFilters) {
  return useQuery<Student[]>({
    queryKey: queryKeys.students.list(getSchoolId(), filters),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');

      // Try cache first
      const cached = await getCachedMany<Student>('students', 'by-school', schoolId, {
        ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
      });

      if (cached && !filters) {
        return cached;
      }
      
      // Build query
      let query = supabase
        .from('students')
        .select('*')
        .eq('school_id', schoolId);
      
      if (filters?.grade) query = query.eq('grade', filters.grade);
      if (filters?.section) query = query.eq('section', filters.section);
      if (filters?.active !== undefined) {
        query = query.eq('is_active', filters.active);
      } else {
        query = query.eq('is_active', true);
      }
      
      if (filters?.search) {
        query = query.or(
          `full_name_ar.ilike.%${filters.search}%,full_name_en.ilike.%${filters.search}%,student_id_number.ilike.%${filters.search}%`
        );
      }
      
      const { data, error } = await query.order('full_name_ar');
      if (error) throw error;

      // Cache the results
      if (!filters && data) {
        await setCachedMany('students', data, 'by-school', schoolId, {
          ttl: CACHE_CONFIG.TTL.SEMI_STATIC,
        });
      }
      
      return data || [];
    },
    staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
    gcTime: 60 * 60 * 1000, // Keep in memory for 1 hour
  });
}

/**
 * Get single student with caching
 */
export function useStudent(studentId: number) {
  return useQuery({
    queryKey: queryKeys.students.detail(studentId),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', studentId)
        .eq('school_id', schoolId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
    staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
  });
}

/**
 * Search students with debouncing
 */
export function useStudentSearch(query: string) {
  return useQuery({
    queryKey: queryKeys.students.search(query),
    queryFn: async () => {
      if (!query || query.length < 2) return [];
      
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .or(
          `full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`
        )
        .order('full_name_ar')
        .limit(20);
      
      if (error) throw error;
      return data || [];
    },
    enabled: query.length >= 2,
    staleTime: CACHE_CONFIG.STALE_TIME.DYNAMIC,
  });
}

/**
 * Update student with optimistic updates
 */
export function useUpdateStudent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      const result = await updateStudentAction(id, updates);
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    onMutate: async ({ id, updates }) => {
      // Optimistic update
      const rollback = optimisticUpdate<Student>(
        queryClient,
        queryKeys.students.detail(id),
        (old) => (old ? { ...old, ...updates } : old as Student)
      );

      return { rollback };
    },
    onError: (_error, _variables, context) => {
      // Rollback on error
      context?.rollback();
    },
    onSuccess: (_data, variables) => {
      // Invalidate related queries
      const schoolId = getSchoolId();
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all(schoolId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.students.detail(variables.id) });
    },
  });
}

/**
 * Get students by class with caching
 */
export function useStudentsByClass(grade: string, section: string) {
  return useQuery({
    queryKey: queryKeys.students.byClass(grade, section),
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('school_id', schoolId)
        .eq('grade', grade)
        .eq('section', section)
        .eq('is_active', true)
        .order('full_name_ar');
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!grade && !!section,
    staleTime: CACHE_CONFIG.STALE_TIME.SEMI_STATIC,
  });
}

// Helper to get school ID
function getSchoolId(): string {
  // This will be replaced with actual implementation
  return 'default';
}
