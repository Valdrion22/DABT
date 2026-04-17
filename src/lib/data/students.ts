/**
 * Student Data Layer
 * React Query hooks for student operations
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { updateStudent as updateStudentAction } from '@/lib/mutations/students';

// Types matching Supabase schema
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
 * Get all students with filters and proper typing
 */
export function useStudents(filters?: StudentFilters) {
  return useQuery<Student[]>({
    queryKey: ['students', filters],
    queryFn: async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const schoolId = session?.user?.user_metadata?.school_id;
      
      if (!schoolId) throw new Error('No school ID');
      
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
      
      return data;
    },
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Get single student by ID
 */
export function useStudent(studentId: number) {
  return useQuery({
    queryKey: ['students', studentId],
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
    staleTime: 60000, // 1 minute
  });
}

/**
 * Search students (debounced)
 */
export function useStudentSearch(query: string) {
  return useQuery({
    queryKey: ['students', 'search', query],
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
      return data;
    },
    enabled: query.length >= 2,
    staleTime: 10000, // 10 seconds
  });
}

/**
 * Update student (uses server action)
 */
export function useUpdateStudent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      const result = await updateStudentAction(id, updates);
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    onSuccess: (data, variables) => {
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['students', variables.id] });
    },
  });
}

/**
 * Get students by class
 */
export function useStudentsByClass(grade: string, section: string) {
  return useQuery({
    queryKey: ['students', 'class', grade, section],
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
      return data;
    },
    enabled: !!grade && !!section,
    staleTime: 60000,
  });
}
