'use server';

/**
 * Server-side queries for Attendance
 * All attendance-related read operations.
 *
 * Real schema:
 *   attendance_sessions: id, school_id, academic_year_id, class_id, section_id,
 *     period_id, attendance_date, started_by, finalized_by, status,
 *     present_count, expected_count, started_at, finalized_at.
 *   attendance_records: id, school_id, session_id, student_id, status, source,
 *     scanned_card_id, marked_by, marked_at, notes.
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * Get attendance records for current school
 */
export const getAttendanceLogs = cache(async (filters?: {
  sessionId?: string;
  studentId?: string;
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
          class_id,
          section_id,
          student_number
        ),
        attendance_sessions (
          id,
          class_id,
          section_id,
          period_id,
          attendance_date
        )
      `)
      .eq('school_id', schoolId);

    if (filters?.sessionId) query = query.eq('session_id', filters.sessionId);
    if (filters?.studentId) query = query.eq('student_id', filters.studentId);
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.startDate) query = query.gte('marked_at', filters.startDate);
    if (filters?.endDate) query = query.lte('marked_at', filters.endDate);

    const { data, error } = await query.order('marked_at', { ascending: false });

    if (error) {
      console.error('Error fetching attendance records:', error);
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
 * Get attendance sessions for current school
 */
export const getScanSessions = cache(async (filters?: {
  teacherProfileId?: string;
  status?: string;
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
        teachers:started_by (
          id,
          full_name_ar,
          full_name_en
        )
      `)
      .eq('school_id', schoolId);

    if (filters?.teacherProfileId) query = query.eq('started_by', filters.teacherProfileId);
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.startDate) query = query.gte('attendance_date', filters.startDate);
    if (filters?.endDate) query = query.lte('attendance_date', filters.endDate);

    const { data, error } = await query.order('started_at', { ascending: false });

    if (error) {
      console.error('Error fetching attendance sessions:', error);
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

    const today = new Date().toISOString().split('T')[0];
    const startOfDay = `${today}T00:00:00`;
    const endOfDay = `${today}T23:59:59`;

    const { count: totalStudents } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true);

    const { data: logs } = await supabase
      .from('attendance_records')
      .select('status')
      .eq('school_id', schoolId)
      .gte('marked_at', startOfDay)
      .lte('marked_at', endOfDay);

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
export const getStudentAttendanceHistory = cache(async (studentId: string, days: number = 30) => {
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
      .from('attendance_records')
      .select(`
        *,
        attendance_sessions (
          attendance_date,
          period_id,
          class_id,
          section_id
        )
      `)
      .eq('student_id', studentId)
      .eq('school_id', schoolId)
      .gte('marked_at', startDate.toISOString())
      .order('marked_at', { ascending: false });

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
 * Get attendance statistics by class.
 * (Renamed from byGrade since schema uses class_id, not a `grade` string column.)
 */
export const getAttendanceByGrade = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const today = new Date().toISOString().split('T')[0];
    const startOfDay = `${today}T00:00:00`;
    const endOfDay = `${today}T23:59:59`;

    const { data: students } = await supabase
      .from('students')
      .select('id, class_id, section_id, grade_id')
      .eq('school_id', schoolId)
      .eq('is_active', true);

    const { data: attendance } = await supabase
      .from('attendance_records')
      .select('student_id, status')
      .eq('school_id', schoolId)
      .gte('marked_at', startOfDay)
      .lte('marked_at', endOfDay);

    const gradeStats: Record<string, any> = {};

    (students || []).forEach((student: any) => {
      const key = String(student.grade_id || student.class_id || 'unknown');
      if (!gradeStats[key]) {
        gradeStats[key] = { total: 0, present: 0, absent: 0, late: 0 };
      }
      gradeStats[key].total++;
    });

    (attendance || []).forEach((log: any) => {
      const student: any = students?.find((s: any) => String(s.id) === String(log.student_id));
      if (!student) return;
      const key = String(student.grade_id || student.class_id || 'unknown');
      if (!gradeStats[key]) return;
      if (log.status === 'present') gradeStats[key].present++;
      else if (log.status === 'late') gradeStats[key].late++;
    });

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
 * Get active attendance session for current teacher
 */
export async function getActiveSession() {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();

    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (!user || userError) {
      return { data: null, error: 'Unauthorized' };
    }

    const { data: teacher } = await (supabase
      .from('profiles') as any)
      .select('id')
      .eq('auth_user_id', user.id)
      .eq('active_role', 'teacher')
      .maybeSingle();

    if (!teacher) {
      return { data: null, error: 'Teacher not found' };
    }

    const { data, error } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('school_id', schoolId)
      .eq('started_by', (teacher as any).id)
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
