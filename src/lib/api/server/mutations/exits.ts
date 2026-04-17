/**
 * Server Actions for Exit Management
 * Replaces NestJS exit service methods
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function approveExit(exitId: number) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info from users table
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('person_id, school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Verify exit belongs to teacher's school
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .select('school_id, status')
      .eq('id', exitId)
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Exit request not found' };
    }

    if (exitRequest.school_id !== teacher.school_id) {
      return { success: false, error: 'Cannot approve exits from other schools' };
    }

    if (exitRequest.status !== 'pending') {
      return { success: false, error: 'Exit request already processed' };
    }

    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString(),
      })
      .eq('id', exitId)
      .eq('school_id', teacher.school_id);

    if (updateError) {
      console.error('Failed to approve exit:', updateError);
      return { success: false, error: 'Failed to approve exit' };
    }

    // Revalidate the exits page
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}

export async function rejectExit(exitId: number) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info from users table
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('person_id, school_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Verify exit belongs to teacher's school
    const { data: exitRequest, error: exitError } = await supabase
      .from('exit_requests')
      .select('school_id, status')
      .eq('id', exitId)
      .single();

    if (exitError || !exitRequest) {
      return { success: false, error: 'Exit request not found' };
    }

    if (exitRequest.school_id !== teacher.school_id) {
      return { success: false, error: 'Cannot reject exits from other schools' };
    }

    if (exitRequest.status !== 'pending') {
      return { success: false, error: 'Exit request already processed' };
    }

    // Update exit request
    const { error: updateError } = await supabase
      .from('exit_requests')
      .update({
        status: 'cancelled',
        approved_at: new Date().toISOString(),
      })
      .eq('id', exitId)
      .eq('school_id', teacher.school_id);

    if (updateError) {
      console.error('Failed to reject exit:', updateError);
      return { success: false, error: 'Failed to reject exit' };
    }

    // Revalidate the exits page
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}

export async function createExitRequest(studentId: number, reason: string) {
  try {
    const supabase: any = await createClient();

    // Get current user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return { success: false, error: 'Unauthorized' };
    }

    // Get teacher info from users table
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('school_id, person_id')
      .eq('id', session.user.id)
      .eq('role', 'teacher')
      .single();

    if (teacherError || !teacher) {
      return { success: false, error: 'Teacher not found' };
    }

    // Verify student belongs to teacher's school
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, school_id')
      .eq('id', studentId)
      .single();

    if (studentError || !student) {
      return { success: false, error: 'Student not found' };
    }

    if (student.school_id !== teacher.school_id) {
      return { success: false, error: 'Cannot create exit for students from other schools' };
    }

    // Create exit request
    const { data, error: insertError } = await supabase
      .from('exit_requests')
      .insert({
        student_id: studentId,
        school_id: teacher.school_id,
        teacher_id: teacher.person_id,
        destination_id: 'other',
        destination_custom: reason,
        duration_minutes: 10,
        requested_at: new Date().toISOString(),
        expected_return_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        status: 'pending',
      })
      .select()
      .single();

    if (insertError) {
      console.error('Failed to create exit request:', insertError);
      return { success: false, error: 'Failed to create exit request' };
    }

    // Revalidate the exits page
    revalidatePath('/dashboard/exits');
    revalidatePath('/dashboard/principal/exits');

    return { success: true, data };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'Internal server error' };
  }
}
