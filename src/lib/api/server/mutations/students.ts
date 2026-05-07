'use server';

/**
 * Server Actions for Student Management
 * All student-related write operations
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// Validation schemas
const StudentUpdateSchema = z.object({
  full_name_ar: z.string().min(1).optional(),
  full_name_en: z.string().min(1).optional(),
  grade: z.string().optional(),
  section: z.string().optional(),
  parent_phone: z.string().optional(),
  parent_email: z.string().email().optional(),
  risk_score: z.number().min(0).max(1).optional(),
});

/**
 * Get current teacher's school ID
 */
async function getTeacherSchoolId() {
  const supabase = await createClient();
  
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  
  const { data: teacher } = await (supabase
    .from('profiles') as any)
    .select('school_id')
    .eq('id', session.user.id)
    .eq('active_role', 'teacher')
    .single();
  
  return teacher?.school_id || null;
}

/**
 * Update student information
 */
export async function updateStudent(studentId: number, updates: unknown) {
  try {
    const supabase = await createClient();
    const schoolId = await getTeacherSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
    // Validate updates
    const validatedUpdates = StudentUpdateSchema.parse(updates);
    
    // Verify student belongs to teacher's school
    const { data: student } = await (supabase
      .from('students') as any)
      .select('school_id')
      .eq('id', studentId)
      .single();
    
    if (!student || student.school_id !== schoolId) {
      return { error: 'Student not found', success: false };
    }
    
    // Update student
    const { data, error } = await (supabase
      .from('students') as any)
      .update({
        ...validatedUpdates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .eq('school_id', schoolId)
      .select()
      .single();
    
    if (error) {
      console.error('Database error:', error);
      return { error: 'Failed to update student', success: false };
    }
    
    revalidatePath('/dashboard/students');
    revalidatePath(`/dashboard/students/${studentId}`);
    
    return { success: true, data };
  } catch (error) {

    console.error('Student update error:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Update student risk score
 */
export async function updateStudentRiskScore(
  studentId: number,
  riskScore: number,
  explanation: string
) {
  try {
    const supabase = await createClient();
    const schoolId = await getTeacherSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
    // Validate risk score
    if (riskScore < 0 || riskScore > 1) {
      return { error: 'Invalid risk score', success: false };
    }
    
    // Verify student belongs to teacher's school
    const { data: student } = await (supabase
      .from('students') as any)
      .select('school_id')
      .eq('id', studentId)
      .single();
    
    if (!student || student.school_id !== schoolId) {
      return { error: 'Student not found', success: false };
    }
    
    // Update risk score
    const { error } = await (supabase
      .from('students') as any)
      .update({
        risk_score: riskScore,
        risk_explanation_ar: explanation,
        risk_last_calculated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .eq('school_id', schoolId);
    
    if (error) {
      return { error: error.message, success: false };
    }
    
    revalidatePath('/dashboard/students');
    revalidatePath(`/dashboard/students/${studentId}`);
    
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Deactivate student (soft delete)
 */
export async function deactivateStudent(studentId: number) {
  try {
    const supabase = await createClient();
    const schoolId = await getTeacherSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
    // Verify student belongs to teacher's school
    const { data: student } = await (supabase
      .from('students') as any)
      .select('school_id')
      .eq('id', studentId)
      .single();
    
    if (!student || student.school_id !== schoolId) {
      return { error: 'Student not found', success: false };
    }
    
    // Deactivate student
    const { error } = await (supabase
      .from('students') as any)
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .eq('school_id', schoolId);
    
    if (error) {
      return { error: error.message, success: false };
    }
    
    revalidatePath('/dashboard/students');
    
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Reactivate student
 */
export async function reactivateStudent(studentId: number) {
  try {
    const supabase = await createClient();
    const schoolId = await getTeacherSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
    // Verify student belongs to teacher's school
    const { data: student } = await (supabase
      .from('students') as any)
      .select('school_id')
      .eq('id', studentId)
      .single();
    
    if (!student || student.school_id !== schoolId) {
      return { error: 'Student not found', success: false };
    }
    
    // Reactivate student
    const { error } = await (supabase
      .from('students') as any)
      .update({
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .eq('school_id', schoolId);
    
    if (error) {
      return { error: error.message, success: false };
    }
    
    revalidatePath('/dashboard/students');
    
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}
