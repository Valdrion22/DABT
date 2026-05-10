'use server';

/**
 * Server-side queries for Students.
 * Schema: id, school_id, student_number, full_name_ar/_en, grade_id, class_id,
 *   section_id, guardian_name, guardian_phone, is_active.
 * No legacy columns: grade, section, student_id_number, photo_url, risk_score.
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

function sanitizeOrPattern(value: string): string {
  return String(value).replace(/[,()]/g, ' ').trim();
}

/**
 * Get all students for current school
 */
export const getStudents = cache(async (filters?: {
  classId?: string;
  sectionId?: string;
  gradeId?: string;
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

    if (filters?.gradeId) query = query.eq('grade_id', filters.gradeId);
    if (filters?.classId) query = query.eq('class_id', filters.classId);
    if (filters?.sectionId) query = query.eq('section_id', filters.sectionId);

    if (filters?.active !== undefined) {
      query = query.eq('is_active', filters.active);
    } else {
      query = query.eq('is_active', true);
    }

    if (filters?.search) {
      const sanitized = sanitizeOrPattern(filters.search);
      if (sanitized) {
        query = query.or(
          `full_name_ar.ilike.%${sanitized}%,full_name_en.ilike.%${sanitized}%,student_number.ilike.%${sanitized}%`
        );
      }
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
 * Get student by ID (uuid)
 */
export const getStudentById = cache(async (studentId: string, schoolId?: string) => {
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
      .maybeSingle();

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
 * Get students by class+section (uuids).
 */
export const getStudentsByClass = cache(async (classId: string, sectionId: string, schoolId?: string) => {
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
      .eq('class_id', classId)
      .eq('section_id', sectionId)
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
 * High-risk students stub.
 * TODO: schema has no risk_score column; returning empty array.
 */
export const getHighRiskStudents = cache(async (_threshold: number = 0.5, _schoolId?: string) => {
  return { data: [] as any[], error: null };
});

/**
 * Get student count by grade_id.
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
      .select('grade_id')
      .eq('school_id', resolvedSchoolId)
      .eq('is_active', true);

    if (error) {
      return { data: null, error: error.message };
    }

    const counts = (data as any[]).reduce((acc: Record<string, number>, student: any) => {
      const key = String(student.grade_id ?? 'unknown');
      acc[key] = (acc[key] || 0) + 1;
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
 * Search students by name or student_number
 */
export async function searchStudents(query: string, schoolId?: string) {
  try {
    const supabase = await createClient();
    const resolvedSchoolId = schoolId || await getUserSchoolId();

    if (!resolvedSchoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const sanitized = sanitizeOrPattern(query);
    if (!sanitized) return { data: [], error: null };

    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', resolvedSchoolId)
      .eq('is_active', true)
      .or(
        `full_name_ar.ilike.%${sanitized}%,full_name_en.ilike.%${sanitized}%,student_number.ilike.%${sanitized}%`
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
