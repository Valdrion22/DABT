/**
 * Student Mutations
 * Server actions for student write operations
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const UpdateSchema = z.object({
  full_name_ar: z.string().min(1).optional(),
  full_name_en: z.string().min(1).optional(),
  grade: z.string().optional(),
  section: z.string().optional(),
  parent_phone: z.string().optional(),
  parent_email: z.string().email().optional(),
  risk_score: z.number().min(0).max(1).optional(),
});

async function getSchoolId() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  
  const { data: user } = await (supabase
    .from('profiles') as any)
    .select('school_id')
    .eq('id', session.user.id)
    .single();
  
  return user?.school_id || null;
}

export async function updateStudent(studentId: number, updates: unknown) {
  try {
    const supabase = await createClient();
    const schoolId = await getSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
    const validatedUpdates = UpdateSchema.parse(updates);
    
    const { data: student } = await (supabase
      .from('students') as any)
      .select('school_id')
      .eq('id', studentId)
      .single();
    
    if (!student || student.school_id !== schoolId) {
      return { error: 'Student not found', success: false };
    }
    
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
      return { error: 'Failed to update student', success: false };
    }
    
    revalidatePath('/dashboard/students');
    revalidatePath(`/dashboard/students/${studentId}`);
    
    return { success: true, data };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function updateRiskScore(
  studentId: number,
  riskScore: number,
  explanation: string
) {
  try {
    const supabase = await createClient();
    const schoolId = await getSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
    if (riskScore < 0 || riskScore > 1) {
      return { error: 'Invalid risk score', success: false };
    }
    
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
    
    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function deactivateStudent(studentId: number) {
  try {
    const supabase = await createClient();
    const schoolId = await getSchoolId();
    
    if (!schoolId) {
      return { error: 'Unauthorized', success: false };
    }
    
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
