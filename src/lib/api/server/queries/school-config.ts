/**
 * School configuration queries
 * Get school settings like grade range, timezone, etc.
 */

import { createClient } from '@/lib/supabase/server';

export interface SchoolConfig {
  id: string;
  name_en: string;
  name_ar: string;
  min_grade: number;
  max_grade: number;
  timezone: string;
  language: string;
}

/**
 * Get school configuration including grade range
 */
export async function getSchoolConfig(schoolId: string): Promise<SchoolConfig | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('schools')
    .select('id, name_en, name_ar, timezone, language')
    .eq('id', schoolId)
    .single();
  
  if (error) {
    console.error('Error fetching school config:', error);
    return null;
  }
  
  // Return with default grade range until migration is run
  return {
    ...data,
    min_grade: 1,
    max_grade: 12,
  } as SchoolConfig;
}

/**
 * Get valid grades for a school
 */
export async function getSchoolGrades(schoolId: string): Promise<number[]> {
  const config = await getSchoolConfig(schoolId);
  
  if (!config) {
    // Default to 1-12 if config not found
    return Array.from({ length: 12 }, (_, i) => i + 1);
  }
  
  // Generate array from min to max grade
  const grades: number[] = [];
  for (let i = config.min_grade; i <= config.max_grade; i++) {
    grades.push(i);
  }
  
  return grades;
}

/**
 * Check if a grade is valid for a school
 */
export async function isValidGrade(schoolId: string, grade: number): Promise<boolean> {
  const config = await getSchoolConfig(schoolId);
  
  if (!config) {
    return grade >= 1 && grade <= 12;
  }
  
  return grade >= config.min_grade && grade <= config.max_grade;
}
