'use server';

/**
 * Server-side queries for Students
 * All student-related read operations
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * Get all students for current school
 * Cached for performance
 */
export const getStudents = cache(async (filters?: {
  grade?: string;
  section?: string;
  search?: string;
  active?: boolean;
  schoolId?: string;
}) => {
  try {
    const supabase = await createClient();
    const schoolId = filters?.schoolId || await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    let query = supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId);
    
    // Apply filters
    if (filters?.grade) {
      query = query.eq('grade', filters.grade);
    }
    
    if (filters?.section) {
      query = query.eq('section', filters.section);
    }
    
    if (filters?.active !== undefined) {
      query = query.eq('is_active', filters.active);
    } else {
      query = query.eq('is_active', true); // Default to active only
    }
    
    if (filters?.search) {
      query = query.or(
        `full_name_ar.ilike.%${filters.search}%,full_name_en.ilike.%${filters.search}%,student_id_number.ilike.%${filters.search}%`
      );
    }
    
    const { data, error } = await query.order('full_name_ar');
    
    if (error) {
      console.error('Error fetching students:', error);
      return { data: null, error: error.message };
    }
    
    return { data, error: null };
  } catch (error) {

    console.error('Unexpected error:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get student by ID
 */
export const getStudentById = cache(async (studentId: number, schoolId?: string) => {
  try {
    const supabase = await createClient();
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', studentId)
      .eq('school_id', resolvedSchoolId)
      .single();
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get students by class (grade + section)
 */
export const getStudentsByClass = cache(async (grade: string, section: string, schoolId?: string) => {
  try {
    const supabase = await createClient();
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', resolvedSchoolId)
      .eq('grade', grade)
      .eq('section', section)
      .eq('is_active', true)
      .order('full_name_ar');
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get high-risk students
 */
export const getHighRiskStudents = cache(async (threshold: number = 0.5, schoolId?: string) => {
  try {
    const supabase = await createClient();
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', resolvedSchoolId)
      .eq('is_active', true)
      .gte('risk_score', threshold)
      .order('risk_score', { ascending: false });
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get student count by grade
 */
export const getStudentCountByGrade = cache(async (schoolId?: string) => {
  try {
    const supabase = await createClient();
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('students')
      .select('grade')
      .eq('school_id', resolvedSchoolId)
      .eq('is_active', true);
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    // Count by grade
    const counts = data.reduce((acc: Record<string, number>, student: any) => {
      acc[String(student.grade)] = (acc[String(student.grade)] || 0) + 1;
      return acc;
    }, {});
    
    return { data: counts, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Search students by name or ID
 */
export async function searchStudents(query: string, schoolId?: string) {
  try {
    const supabase = await createClient();
    const resolvedSchoolId = schoolId || await getUserSchoolId();
    
    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', resolvedSchoolId)
      .eq('is_active', true)
      .or(
        `full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`
      )
      .order('full_name_ar')
      .limit(20);
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
