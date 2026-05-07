'use server';

/**
 * Server-side queries for Attendance
 * All attendance-related read operations
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * Get attendance logs for current school
 */
export const getAttendanceLogs = cache(async (filters?: {
  sessionId?: string;
  studentId?: number;
  status?: 'present' | 'absent' | 'late' | 'excused';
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
      .from('attendance_records')
      .select(`
        *,
        students (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number
        ),
        scan_sessions (
          id,
          session_name,
          grade,
          section,
          subject
        )
      `)
      .eq('school_id', schoolId);
    
    if (filters?.sessionId) {
      query = query.eq('session_id', filters.sessionId);
    }
    
    if (filters?.studentId) {
      query = query.eq('student_id', filters.studentId);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.startDate) {
      query = query.gte('scanned_at', filters.startDate);
    }
    
    if (filters?.endDate) {
      query = query.lte('scanned_at', filters.endDate);
    }
    
    const { data, error } = await query.order('scanned_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching attendance logs:', error);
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
 * Get scan sessions for current school
 */
export const getScanSessions = cache(async (filters?: {
  teacherId?: string;
  status?: 'active' | 'completed' | 'cancelled';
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
      .from('attendance_sessions')
      .select(`
        *,
        teachers:teacher_id (
          id,
          full_name_ar,
          full_name_en
        )
      `)
      .eq('school_id', schoolId);
    
    if (filters?.teacherId) {
      query = query.eq('started_by', filters.teacherId);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.startDate) {
      query = query.gte('session_date', filters.startDate);
    }
    
    if (filters?.endDate) {
      query = query.lte('session_date', filters.endDate);
    }
    
    const { data, error } = await query.order('started_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching scan sessions:', error);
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
 * Get today's attendance summary
 */
export const getTodayAttendanceSummary = cache(async () => {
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
    
    // Get total students
    const { count: totalStudents } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true);
    
    // Get today's attendance logs
    const { data: logs } = await supabase
      .from('attendance_records')
      .select('status')
      .eq('school_id', schoolId)
      .gte('scanned_at', startOfDay)
      .lte('scanned_at', endOfDay);
    
    // Count by status
    const byStatus = (logs || []).reduce((acc: any, log: any) => {
      acc[String(log.status)] = (acc[String(log.status)] || 0) + 1;
      return acc;
    }, {});
    
    const present = byStatus.present || 0;
    const late = byStatus.late || 0;
    const excused = byStatus.excused || 0;
    const absent = (totalStudents || 0) - present - late - excused;
    
    const attendanceRate = totalStudents && totalStudents > 0
      ? Math.round((present / totalStudents) * 100)
      : 0;
    
    return {
      data: {
        totalStudents: totalStudents || 0,
        present,
        absent: Math.max(0, absent),
        late,
        excused,
        attendanceRate,
      },
      error: null,
    };
  } catch (error) {

    console.error('Error fetching attendance summary:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get student attendance history
 */
export const getStudentAttendanceHistory = cache(async (studentId: number, days: number = 30) => {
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
    
    // Get attendance history
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const { data, error } = await supabase
      .from('attendance_records')
      .select(`
        *,
        scan_sessions (
          session_name,
          subject,
          period_number
        )
      `)
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .gte('scanned_at', startDate.toISOString())
      .order('scanned_at', { ascending: false });
    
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
 * Get attendance statistics by grade
 */
export const getAttendanceByGrade = cache(async () => {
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
    
    // Get all students grouped by grade
    const { data: students } = await supabase
      .from('students')
      .select('id, grade')
      .eq('school_id', schoolId)
      .eq('is_active', true);
    
    // Get today's attendance
    const { data: attendance } = await supabase
      .from('attendance_records')
      .select('student_id, status')
      .eq('school_id', schoolId)
      .gte('scanned_at', startOfDay)
      .lte('scanned_at', endOfDay);
    
    // Group by grade
    const gradeStats: Record<string, any> = {};
    
    (students || []).forEach((student: any) => {
      if (!gradeStats[String(student.grade)]) {
        gradeStats[String(student.grade)] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
        };
      }
      gradeStats[String(student.grade)].total++;
    });
    
    (attendance || []).forEach((log: any) => {
      const student: any = students?.find((s: any) => String(s.id) === String(log.student_id));
      if (student && gradeStats[String(student.grade)]) {
        if (log.status === 'present') {
          gradeStats[String(student.grade)].present++;
        } else if (log.status === 'late') {
          gradeStats[String(student.grade)].late++;
        }
      }
    });
    
    // Calculate absent
    Object.keys(gradeStats).forEach(grade => {
      gradeStats[grade].absent = gradeStats[grade].total - gradeStats[grade].present - gradeStats[grade].late;
      gradeStats[grade].attendanceRate = gradeStats[grade].total > 0
        ? Math.round((gradeStats[grade].present / gradeStats[grade].total) * 100)
        : 0;
    });
    
    return { data: gradeStats, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * Get active scan session for current teacher
 */
export async function getActiveSession() {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Get current user - SECURITY FIX: Use getUser() instead of getSession()
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (!user || userError) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Get teacher info from users table
    const { data: teacher } = await (supabase
      .from('profiles') as any)
      .select('id, person_id')
      .eq('auth_user_id', user.id)
      .eq('active_role', 'teacher')
      .single();
    
    if (!teacher) {
      return { data: null, error: 'Teacher not found' };
    }
    
    // Get active session
    const { data, error } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('school_id', schoolId)
      .eq('started_by', teacher.id)
      .eq('status', 'active')
      .order('started_at', { ascending: false })
      .limit(1)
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
}
