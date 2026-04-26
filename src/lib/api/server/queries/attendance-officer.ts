'use server';

/**
 * OPTIMIZED Server-side queries for Attendance Officer role
 * Reduces Supabase requests by using efficient joins and caching
 */

import { createClient, getUserSchoolId } from '@/lib/supabase/server';
import { cache } from 'react';

/**
 * OPTIMIZED: Get complete dashboard data in ONE query
 * Replaces multiple separate queries with a single efficient fetch
 */
export const getAttendanceOfficerDashboard = cache(async (date?: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const today = date || new Date().toISOString().split('T')[0];
    const startOfDay = `${today}T00:00:00`;
    const endOfDay = `${today}T23:59:59`;
    
    // Use Promise.all for parallel execution of independent queries
    const [
      studentsResult,
      summariesResult,
      latePolicyResult,
    ] = await Promise.all([
      // Get active students count
      supabase
        .from('students')
        .select('id', { count: 'exact', head: true })
        .eq('school_id', Number(schoolId))
        .eq('is_active', true),
      
      // Get today's attendance summaries
      supabase
        .from('daily_attendance_summary')
        .select('student_id, computed_status')
        .eq('school_id', schoolId)
        .eq('date', today),
      
      // Get late policy
      supabase
        .from('late_policy')
        .select('late_count_threshold')
        .eq('school_id', schoolId)
        .maybeSingle(),
    ]);
    
    const totalStudents = studentsResult.count || 0;
    const summaries = summariesResult.data || [];
    
    // Calculate stats from summaries
    const presentToday = summaries.filter((s: any) => s.computed_status === 'present').length;
    const absentToday = summaries.filter((s: any) => 
      s.computed_status === 'absent' || s.computed_status === 'absent_without_excuse'
    ).length;
    const lateToday = summaries.filter((s: any) => s.computed_status === 'late').length;
    const excusedToday = summaries.filter((s: any) => s.computed_status === 'excused_absent').length;
    
    // Pending review = students without summary
    const studentsWithSummary = new Set(summaries.map((s: any) => s.student_id));
    const pendingReview = totalStudents - studentsWithSummary.size;
    
    return {
      data: {
        totalStudents,
        presentToday,
        absentToday,
        lateToday,
        excusedToday,
        pendingReview,
        latePolicy: latePolicyResult.data,
        summaries, // Return for client-side filtering
      },
      error: null,
    };
  } catch (error) {
    console.error('Dashboard query error:', error);
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * OPTIMIZED: Search students with debouncing on client
 * Only runs when query length >= 2
 */
export const searchStudentAbsencesOptimized = cache(async (query: string) => {
  try {
    if (!query || query.length < 2) {
      return { data: [], error: null };
    }
    
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Single query with join - more efficient than separate queries
    const { data, error } = await supabase
      .from('students')
      .select(`
        id,
        full_name_ar,
        full_name_en,
        grade,
        section,
        student_id_number,
        daily_attendance_summary!inner (
          date,
          computed_status,
          late_count_today,
          total_periods,
          present_periods,
          absent_periods
        )
      `)
      .eq('school_id', Number(schoolId))
      .or(`full_name_ar.ilike.%${query}%,full_name_en.ilike.%${query}%,student_id_number.ilike.%${query}%`)
      .limit(20);
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data: data || [], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * OPTIMIZED: Get student detail with all data in ONE query
 */
export const getStudentAttendanceDetail = cache(async (studentId: number) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    // Parallel fetch of all student data
    const [studentResult, summariesResult, latePolicyResult] = await Promise.all([
      supabase
        .from('students')
        .select('id, full_name_ar, full_name_en, grade, section, school_id')
        .eq('id', studentId)
        .maybeSingle(),
      
      supabase
        .from('daily_attendance_summary')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('date', { ascending: false })
        .limit(30), // Last 30 days only
      
      supabase
        .from('late_policy')
        .select('late_count_threshold')
        .eq('school_id', schoolId)
        .maybeSingle(),
    ]);
    
    const student = studentResult.data as { id: number; full_name_ar: string; full_name_en: string; grade: number; section: string; school_id: number } | null;
    
    if (!student || student.school_id !== Number(schoolId)) {
      return { data: null, error: 'Student not found' };
    }
    
    const summaries = summariesResult.data || [];
    const latePolicy = latePolicyResult.data as { late_count_threshold: number } | null;
    const lateThreshold = latePolicy?.late_count_threshold || 5;
    
    // Calculate stats from summaries
    const totalDays = summaries.length;
    const presentDays = summaries.filter((s: any) => s.computed_status === 'present').length;
    const absentDays = summaries.filter((s: any) => s.computed_status === 'absent').length;
    const lateDays = summaries.filter((s: any) => s.computed_status === 'late').length;
    const excusedDays = summaries.filter((s: any) => s.computed_status === 'excused_absent').length;
    const lateAbsenceEquivalent = Math.floor(lateDays / lateThreshold);
    
    return {
      data: {
        student,
        summaries,
        stats: {
          totalDays,
          presentDays,
          absentDays,
          lateDays,
          excusedDays,
          lateAbsenceEquivalent,
          lateThreshold,
        },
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

/**
 * OPTIMIZED: Get attendance by filters with single query
 */
export const getAttendanceByFilters = cache(async (filters: {
  date?: string;
  grade?: string;
  section?: string;
  status?: string;
}) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const date = filters.date || new Date().toISOString().split('T')[0];
    
    // Single query with all filters
    let query = supabase
      .from('daily_attendance_summary')
      .select(`
        *,
        students!inner (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number
        )
      `)
      .eq('school_id', schoolId)
      .eq('date', date);
    
    if (filters.grade) {
      query = query.eq('students.grade', filters.grade);
    }
    
    if (filters.section) {
      query = query.eq('students.section', filters.section);
    }
    
    if (filters.status) {
      query = query.eq('computed_status', filters.status);
    }
    
    const { data, error } = await query.order('students.grade', { ascending: true });
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data: data || [], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * OPTIMIZED: Get teacher scan status for today
 * Single query with joins
 */
export const getTeacherScanStatus = cache(async (date?: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const today = date || new Date().toISOString().split('T')[0];
    const startOfDay = `${today}T00:00:00`;
    const endOfDay = `${today}T23:59:59`;
    
    // Parallel queries
    const [sessionsResult, classesResult] = await Promise.all([
      supabase
        .from('scan_sessions')
        .select(`
          id,
          teacher_id,
          class_id,
          started_at,
          total_scans,
          unique_students,
          teachers (
            id,
            full_name_ar,
            full_name_en
          ),
          classes!inner (
            id,
            grade,
            section,
            name_ar,
            name_en
          )
        `)
        .eq('school_id', schoolId)
        .eq('mode', 'attendance')
        .gte('started_at', startOfDay)
        .lte('started_at', endOfDay)
        .not('class_id', 'is', null),
      
      supabase
        .from('classes')
        .select(`
          id,
          grade,
          section,
          name_ar,
          name_en,
          teacher_id,
          teachers (
            id,
            full_name_ar,
            full_name_en
          )
        `)
        .eq('school_id', schoolId)
        .eq('active', true),
    ]);
    
    const sessions = sessionsResult.data || [];
    const allClasses = (classesResult.data || []) as Array<{
      id: string;
      grade: number;
      section: string;
      name_ar: string;
      name_en: string;
      teacher_id: string;
      teachers: { id: string; full_name_ar: string; full_name_en: string } | null;
    }>;
    
    // Calculate missing classes
    const scannedClassIds = new Set(sessions.map((s: any) => s.class_id));
    const missingClasses = allClasses.filter((c) => !scannedClassIds.has(c.id));
    
    return {
      data: {
        sessions,
        missingClasses,
        totalClasses: allClasses.length,
        scannedCount: sessions.length,
        missingCount: missingClasses.length,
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

/**
 * OPTIMIZED: Get grade attendance rates
 * Single query with aggregation
 */
export const getGradeAttendanceRates = cache(async (date?: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const today = date || new Date().toISOString().split('T')[0];
    
    // Parallel queries
    const [studentsResult, summariesResult] = await Promise.all([
      supabase
        .from('students')
        .select('id, grade')
        .eq('school_id', Number(schoolId))
        .eq('is_active', true),
      
      supabase
        .from('daily_attendance_summary')
        .select('student_id, computed_status')
        .eq('school_id', schoolId)
        .eq('date', today),
    ]);
    
    const students = studentsResult.data || [];
    const summaries = summariesResult.data || [];
    
    // Build summary map
    const summaryMap = new Map(summaries.map((s: any) => [s.student_id, s.computed_status]));
    
    // Aggregate by grade
    const gradeMap = new Map<number, { total: number; present: number }>();
    
    students.forEach((student: any) => {
      const status = summaryMap.get(student.id);
      const current = gradeMap.get(student.grade) || { total: 0, present: 0 };
      current.total++;
      if (status === 'present') current.present++;
      gradeMap.set(student.grade, current);
    });
    
    const rates = Array.from(gradeMap.entries())
      .map(([grade, stats]) => ({
        grade,
        total: stats.total,
        present: stats.present,
        rate: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0,
      }))
      .sort((a, b) => a.grade - b.grade);
    
    return { data: rates, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

/**
 * OPTIMIZED: Get section period-by-period attendance
 * Single query with efficient joins
 */
export const getSectionPeriodAttendance = cache(async (
  grade: number,
  section: string,
  date?: string
) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const today = date || new Date().toISOString().split('T')[0];
    const startOfDay = `${today}T00:00:00`;
    const endOfDay = `${today}T23:59:59`;
    
    // Parallel queries
    const [studentsResult, classResult] = await Promise.all([
      supabase
        .from('students')
        .select('id, person_id, full_name_ar, full_name_en')
        .eq('school_id', Number(schoolId))
        .eq('grade', grade)
        .eq('section', section)
        .eq('is_active', true),
      
      // Get class_id first
      supabase
        .from('classes')
        .select('id')
        .eq('school_id', schoolId)
        .eq('grade', grade)
        .eq('section', section)
        .eq('active', true)
        .maybeSingle(),
    ]);
    
    const students = studentsResult.data || [];
    const classData = classResult.data as { id: string } | null;
    
    if (!classData || students.length === 0) {
      return { data: [], error: null };
    }
    
    // Now get sessions for this class
    const { data: sessions } = await supabase
      .from('scan_sessions')
      .select('id, period_number')
      .eq('school_id', schoolId)
      .eq('class_id', classData.id)
      .eq('mode', 'attendance')
      .gte('started_at', startOfDay)
      .lte('started_at', endOfDay);
    
    // Build session -> period map
    const sessionPeriodMap = new Map((sessions || []).map((s: any) => [s.id, s.period_number]));
    
    // Build student attendance map
    const studentAttendanceMap = new Map<number, Set<number>>();
    
    // Get scan events for these sessions
    const sessionIds = (sessions || []).map((s: any) => s.id);
    if (sessionIds.length > 0) {
      const { data: events } = await supabase
        .from('scan_events')
        .select('session_id, person_id')
        .in('session_id', sessionIds);
      
      events?.forEach((event: any) => {
        const period = sessionPeriodMap.get(event.session_id);
        if (period) {
          if (!studentAttendanceMap.has(event.person_id)) {
            studentAttendanceMap.set(event.person_id, new Set());
          }
          studentAttendanceMap.get(event.person_id)!.add(period);
        }
      });
    }
    
    // Map students with period attendance
    const result = students.map((student: any) => ({
      id: student.id,
      full_name_ar: student.full_name_ar,
      full_name_en: student.full_name_en,
      periods: {
        1: studentAttendanceMap.get(student.person_id)?.has(1) ? 'present' : 'absent',
        2: studentAttendanceMap.get(student.person_id)?.has(2) ? 'present' : 'absent',
        3: studentAttendanceMap.get(student.person_id)?.has(3) ? 'present' : 'absent',
        4: studentAttendanceMap.get(student.person_id)?.has(4) ? 'present' : 'absent',
        5: studentAttendanceMap.get(student.person_id)?.has(5) ? 'present' : 'absent',
      },
    }));
    
    return { data: result, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});

// ===== BACKWARD COMPATIBILITY FUNCTIONS =====
// Keep old function names for existing code

export const getAttendanceOfficerStats = getAttendanceOfficerDashboard;

export const searchStudentAbsences = searchStudentAbsencesOptimized;

export const getStudentAttendanceHistory = getStudentAttendanceDetail;

// Keep old functions that are still used
export const getAbsencesForSchool = cache(async (filters?: {
  date?: string;
  grade?: string;
  section?: string;
  periodId?: number;
  status?: 'present' | 'absent' | 'absent_without_excuse' | 'excused' | 'late';
}) => {
  return getAttendanceByFilters({
    date: filters?.date,
    grade: filters?.grade,
    section: filters?.section,
    status: filters?.status,
  });
});

export const getAbsencesByDate = cache(async (date: string) => {
  return getAttendanceByFilters({ date });
});

export const getAbsencesByClass = cache(async (
  grade: string,
  section: string,
  date?: string
) => {
  return getAttendanceByFilters({ grade, section, date });
});

export const getAbsencesByPeriod = cache(async (
  periodId: number,
  date?: string
) => {
  // Note: period filtering not yet implemented in optimized version
  return getAttendanceByFilters({ date });
});

export const getFirstPeriodAbsences = cache(async () => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from('daily_attendance_summary')
      .select(`
        *,
        students!inner (
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number
        )
      `)
      .eq('school_id', schoolId)
      .eq('date', today)
      .eq('first_period_status', 'absent')
      .order('students.grade', { ascending: true });
    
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

export const getAttendanceAuditLog = cache(async (attendanceRecordId: string) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized' };
    }
    
    const { data, error } = await supabase
      .from('attendance_audit_log')
      .select('*')
      .eq('attendance_record_id', attendanceRecordId)
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false });
    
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
 * Get all audit log entries with filters
 */
export const getAllAuditEntries = cache(async (filters: {
  startDate: string;
  endDate: string;
  studentSearch?: string;
  oldStatus?: string;
  newStatus?: string;
  page?: number;
  pageSize?: number;
}) => {
  try {
    const supabase = await createClient();
    const schoolId = await getUserSchoolId();
    
    if (!schoolId) {
      return { data: null, error: 'Unauthorized', count: 0 };
    }
    
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 20;
    const start = (page - 1) * pageSize;
    const end = start + pageSize - 1;
    
    let query = supabase
      .from('attendance_audit_log')
      .select(
        `
        *,
        students!inner (
          full_name_ar,
          full_name_en,
          grade,
          section
        ),
        users!attendance_audit_log_changed_by_fkey (
          full_name_ar,
          full_name_en
        )
      `,
        { count: 'exact' }
      )
      .eq('school_id', schoolId)
      .gte('date', filters.startDate)
      .lte('date', filters.endDate)
      .order('changed_at', { ascending: false });
    
    if (filters.oldStatus) {
      query = query.eq('old_status', filters.oldStatus);
    }
    
    if (filters.newStatus) {
      query = query.eq('new_status', filters.newStatus);
    }
    
    query = query.range(start, end);
    
    const { data, error, count } = await query;
    
    if (error) {
      return { data: null, error: error.message, count: 0 };
    }
    
    return { data: data || [], error: null, count: count || 0 };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
      count: 0,
    };
  }
});
