'use server';

/**
 * Server-side queries for Exit Requests
 * All exit-related read operations
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * Get all exit requests for current school
 */
export const getExitRequests = cache(async (filters?: {
  status?: 'pending' | 'approved' | 'returned' | 'overdue' | 'cancelled';
  studentId?: number;
}) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    let query = supabase
      .from('exit_requests')
      .select(`
        *,
        students!exit_requests_student_id_fkey (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number
        )
      `)
      .eq('school_id', schoolId);
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.studentId) {
      query = query.eq('student_id', filters.studentId);
    }
    
    const { data, error } = await query.order('requested_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching exit requests:', error);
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
 * Get exit request by ID
 */
export const getExitRequestById = cache(async (exitId: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('exit_requests')
      .select(`
        *,
        students!exit_requests_student_id_fkey (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number,
          photo_url
        )
      `)
      .eq('id', exitId)
      .eq('school_id', schoolId)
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
 * Get pending exit requests count
 */
export const getPendingExitsCount = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: 0, error: 'Unauthorized' };
    }
    
    const { count, error } = await supabase
      .from('exit_requests')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('status', 'pending');
    
    if (error) {
      return { data: 0, error: error.message };
    }
    
    return { data: count || 0, error: null };
  } catch (error) {
    return {
      data: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get active exits (approved but not returned)
 */
export const getActiveExits = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('exit_requests')
      .select(`
        *,
        students!exit_requests_student_id_fkey (
          id,
          full_name_ar,
          grade,
          section
        )
      `)
      .eq('school_id', schoolId)
      .eq('status', 'approved')
      .order('approved_at', { ascending: false });
    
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
 * Get overdue exits
 */
export const getOverdueExits = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const now = new Date().toISOString();
    
    const { data, error } = await supabase
      .from('exit_requests')
      .select(`
        *,
        students!exit_requests_student_id_fkey (
          id,
          full_name_ar,
          grade,
          section
        )
      `)
      .eq('school_id', schoolId)
      .eq('status', 'approved')
      .lt('expected_return_at', now)
      .order('expected_return_at', { ascending: true });
    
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
 * Get exit statistics
 */
export const getExitStats = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Get today's date range
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();
    
    // Get today's exits
    const { data: todayExits } = await supabase
      .from('exit_requests')
      .select('status')
      .eq('school_id', schoolId)
      .gte('requested_at', startOfDay)
      .lte('requested_at', endOfDay);
    
    // Count by status
    const byStatus = (todayExits || []).reduce((acc: any, exit: any) => {
      acc[String(exit.status)] = (acc[String(exit.status)] || 0) + 1;
      return acc;
    }, {});
    
    return {
      data: {
        total: todayExits?.length || 0,
        pending: byStatus.pending || 0,
        approved: byStatus.approved || 0,
        returned: byStatus.returned || 0,
        cancelled: byStatus.cancelled || 0,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});
