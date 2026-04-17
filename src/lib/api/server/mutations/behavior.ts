'use server';

/**
 * Server Actions for Behavior Management
 * Replaces NestJS behavior service methods
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// Validation schemas
const BehaviorIncidentSchema = z.object({
  student_id: z.number().int().positive(),
  incident_type: z.string().min(1),
  severity_level: z.enum(['level_1', 'level_2', 'level_3']),
  description_ar: z.string().optional(),
  location: z.string().optional(),
  incident_time: z.string().datetime(),
  timer_duration: z.number().int().positive().optional(),
});

export async function createBehaviorIncident(incident: unknown) {
  try {
    const supabase: any = await createClient();

    // Verify authentication
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', success: false };
    }

    // Get teacher info from users table
    const { data: teacher } = await supabase
      .from('users')
      .select('school_id, person_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (!teacher) {
      return { error: 'Teacher not found', success: false };
    }

    // Validate incident data
    const validatedIncident = BehaviorIncidentSchema.parse(incident);

    // Verify student belongs to teacher's school
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', validatedIncident.student_id)
      .single();

    if (!student || student.school_id !== teacher.school_id) {
      return { error: 'Student not found', success: false };
    }

    // Create incident
    const { data, error } = await supabase
      .from('behavior_incidents')
      .insert({
        ...validatedIncident,
        school_id: teacher.school_id,
        reported_by: teacher.person_id,
        resolution_status: 'pending',
        timer_start:
          validatedIncident.severity_level === 'level_3'
            ? new Date().toISOString()
            : null,
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return { error: 'Failed to create incident', success: false };
    }

    // Revalidate behavior pages
    revalidatePath('/dashboard/behavior');
    revalidatePath('/dashboard');

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('Behavior incident creation error:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function updateBehaviorIncidentStatus(
  incidentId: number,
  status: 'pending' | 'in_progress' | 'resolved'
) {
  try {
    const supabase: any = await createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', success: false };
    }

    // Get teacher info from users table
    const { data: teacher } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (!teacher) {
      return { error: 'Teacher not found', success: false };
    }

    // Update incident
    const { error } = await supabase
      .from('behavior_incidents')
      .update({
        resolution_status: status,
        ...(status === 'resolved' && { timer_start: null }),
      })
      .eq('id', incidentId)
      .eq('school_id', teacher.school_id);

    if (error) {
      return { error: error.message, success: false };
    }

    revalidatePath('/dashboard/behavior');

    return { success: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function getStudentBehaviorHistory(studentId: number) {
  try {
    const supabase: any = await createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', data: null };
    }

    // Get teacher's school from users table
    const { data: teacher } = await supabase
      .from('users')
      .select('school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (!teacher) {
      return { error: 'Teacher not found', data: null };
    }

    // Verify student belongs to school
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', studentId)
      .single();

    if (!student || student.school_id !== teacher.school_id) {
      return { error: 'Student not found', data: null };
    }

    // Get behavior history
    const { data, error } = await supabase
      .from('behavior_incidents')
      .select('*')
      .eq('student_id', studentId)
      .eq('school_id', teacher.school_id)
      .order('incident_time', { ascending: false });

    if (error) {
      return { error: error.message, data: null };
    }

    return { data, error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      data: null,
    };
  }
}
