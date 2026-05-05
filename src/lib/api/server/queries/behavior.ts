'use server';

/**
 * Server-side queries for Behavior Incidents
 * All behavior-related read operations
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * Get all behavior incidents for current school
 */
export const getBehaviorIncidents = cache(async (filters?: {
  status?: 'pending' | 'in_progress' | 'resolved';
  severityLevel?: 'level_1' | 'level_2' | 'level_3';
  studentId?: number;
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
      .from('behavior_incidents')
      .select(`
        *,
        students (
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
      query = query.eq('resolution_status', filters.status);
    }
    
    if (filters?.severityLevel) {
      query = query.eq('severity_level', filters.severityLevel);
    }
    
    if (filters?.studentId) {
      query = query.eq('student_id', filters.studentId);
    }
    
    if (filters?.startDate) {
      query = query.gte('incident_time', filters.startDate);
    }
    
    if (filters?.endDate) {
      query = query.lte('incident_time', filters.endDate);
    }
    
    const { data, error } = await query.order('incident_time', { ascending: false });
    
    if (error) {
      console.error('Error fetching behavior incidents:', error);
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
 * Get behavior incident by ID
 */
export const getBehaviorIncidentById = cache(async (incidentId: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('behavior_incidents')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number,
          photo_url
        ),
        teachers:reported_by (
          id,
          full_name_ar,
          full_name_en
        )
      `)
      .eq('id', incidentId)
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
 * Get pending incidents count
 */
export const getPendingIncidentsCount = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: 0, error: 'Unauthorized' };
    }
    
    const { count, error } = await supabase
      .from('behavior_incidents')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('resolution_status', 'pending');
    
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
 * Get active timers (Level 3 incidents with active timers)
 */
export const getActiveTimers = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('behavior_incidents')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          grade,
          section
        )
      `)
      .eq('school_id', schoolId)
      .eq('severity_level', 'level_3')
      .not('timer_start', 'is', null)
      .eq('resolution_status', 'pending')
      .order('timer_start', { ascending: true });
    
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
export const getStudentBehaviorHistory = cache(async (studentId: number, days: number = 30) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Verify student belongs to school
    const { data: student } = await (supabase
      .from('students') as any)
      .select('school_id')
      .eq('id', studentId)
      .single();
    
    if (!student || student.school_id !== schoolId) {
      return { data: null, error: 'Student not found' };
    }
    
    // Get behavior history
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const { data, error } = await supabase
      .from('behavior_incidents')
      .select('*')
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .gte('incident_time', startDate.toISOString())
      .order('incident_time', { ascending: false });
    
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
 * Get behavior statistics
 */
export const getBehaviorStatistics = cache(async () => {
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
    
    // Get today's incidents
    const { data: todayIncidents } = await supabase
      .from('behavior_incidents')
      .select('severity_level, resolution_status')
      .eq('school_id', schoolId)
      .gte('incident_time', startOfDay)
      .lte('incident_time', endOfDay);
    
    // Count by severity
    const bySeverity = (todayIncidents || []).reduce((acc: any, incident: any) => {
      acc[String(incident.severity_level)] = (acc[String(incident.severity_level)] || 0) + 1;
      return acc;
    }, {});
    
    // Count by status
    const byStatus = (todayIncidents || []).reduce((acc: any, incident: any) => {
      acc[String(incident.resolution_status)] = (acc[String(incident.resolution_status)] || 0) + 1;
      return acc;
    }, {});
    
    return {
      data: {
        total: todayIncidents?.length || 0,
        level_1: bySeverity.level_1 || 0,
        level_2: bySeverity.level_2 || 0,
        level_3: bySeverity.level_3 || 0,
        pending: byStatus.pending || 0,
        in_progress: byStatus.in_progress || 0,
        resolved: byStatus.resolved || 0,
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
