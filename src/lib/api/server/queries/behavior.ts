'use server';

/**
 * Server-side queries for Behavior Records
 * All behavior-related read operations
 *
 * NOTE: Real schema is `behavior_records` with columns
 *   id, school_id, student_id, recorded_by, behavior_type (positive|negative),
 *   category, severity, title, description, occurred_at.
 * Legacy code referenced: incident_type→category, severity_level→severity,
 *   incident_time→occurred_at, resolution_status (does NOT exist),
 *   is_honorable→behavior_type='positive'.
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * Get all behavior records for current school
 */
export const getBehaviorIncidents = cache(async (filters?: {
  // TODO: schema lacks resolution_status; filter is ignored.
  status?: 'pending' | 'in_progress' | 'resolved';
  severityLevel?: string;
  studentId?: string;
  startDate?: string;
  endDate?: string;
}) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    let query = supabase
      .from('behavior_records')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          full_name_en,
          grade_id,
          section_id,
          student_number
        )
      `)
      .eq('school_id', schoolId);

    if (filters?.severityLevel) {
      query = query.eq('severity', filters.severityLevel);
    }

    if (filters?.studentId) {
      query = query.eq('student_id', filters.studentId);
    }

    if (filters?.startDate) {
      query = query.gte('occurred_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('occurred_at', filters.endDate);
    }

    const { data, error } = await query.order('occurred_at', { ascending: false });

    if (error) {
      console.error('Error fetching behavior records:', error);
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
 * Get behavior record by ID
 */
export const getBehaviorIncidentById = cache(async (incidentId: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const { data, error } = await supabase
      .from('behavior_records')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          full_name_en,
          grade_id,
          section_id,
          student_number
        ),
        teachers:recorded_by (
          id,
          full_name_ar,
          full_name_en
        )
      `)
      .eq('id', incidentId)
      .eq('school_id', schoolId)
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
 * Get pending behavior records count.
 * TODO: schema has no `resolution_status`; returning total negative-behavior count
 * for the school as the closest proxy.
 */
export const getPendingIncidentsCount = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: 0, error: 'Unauthorized' };
    }

    const { count, error } = await supabase
      .from('behavior_records')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('behavior_type', 'negative');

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
 * Get active level_3 incidents.
 * TODO: schema has no `timer_start` or `resolution_status`; returning recent
 * highest-severity negative records as proxy.
 */
export const getActiveTimers = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const { data, error } = await supabase
      .from('behavior_records')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          grade_id,
          section_id
        )
      `)
      .eq('school_id', schoolId)
      .eq('severity', 'level_3')
      .eq('behavior_type', 'negative')
      .order('occurred_at', { ascending: true });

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
 * Get student behavior history
 */
export const getStudentBehaviorHistory = cache(async (studentId: string, days: number = 30) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', studentId)
      .maybeSingle();

    if (!student || (student as any).school_id !== schoolId) {
      return { data: null, error: 'Student not found' };
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('behavior_records')
      .select('*')
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .gte('occurred_at', startDate.toISOString())
      .order('occurred_at', { ascending: false });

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
 * Get behavior statistics for today
 */
export const getBehaviorStatistics = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();

    const { data: todayIncidents } = await supabase
      .from('behavior_records')
      .select('severity, behavior_type')
      .eq('school_id', schoolId)
      .gte('occurred_at', startOfDay)
      .lte('occurred_at', endOfDay);

    const bySeverity = (todayIncidents || []).reduce((acc: any, row: any) => {
      acc[String(row.severity)] = (acc[String(row.severity)] || 0) + 1;
      return acc;
    }, {});

    const byType = (todayIncidents || []).reduce((acc: any, row: any) => {
      acc[String(row.behavior_type)] = (acc[String(row.behavior_type)] || 0) + 1;
      return acc;
    }, {});

    return {
      data: {
        total: todayIncidents?.length || 0,
        level_1: bySeverity.level_1 || 0,
        level_2: bySeverity.level_2 || 0,
        level_3: bySeverity.level_3 || 0,
        positive: byType.positive || 0,
        negative: byType.negative || 0,
        // TODO: schema lacks resolution_status; populate zeros to keep callers happy.
        pending: 0,
        in_progress: 0,
        resolved: 0,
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
