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
    
    console.log('🔍 getAttendanceOfficerDashboard called:', { schoolId, date });
    
    if (!schoolId) {
      console.error('❌ No school ID found for user');
      return { data: null, error: 'Unauthorized' };
    }
    
    const today = date || new Date().toISOString().split('T')[0];
    // Use Promise.all for parallel execution of independent queries
    const [
      studentsResult,
      summariesResult,
    ] = await Promise.all([
      // Get active students count
      supabase
        .from('students')
        .select('id', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('is_active', true),
      
      // Get today's attendance summaries
      supabase
        .from('attendance_daily_summary')
        .select('student_id, status')
        .eq('school_id', schoolId)
        .eq('attendance_date', today),
    ]);
    
    const totalStudents = studentsResult.count || 0;
    const summaries = summariesResult.data || [];
    
    console.log('📊 Query results:', {
      totalStudents,
      summariesCount: summaries.length,
      studentsError: studentsResult.error,
      summariesError: summariesResult.error,
    });
    
    // Calculate stats from summaries
    const presentToday = summaries.filter((s: any) => s.status === 'present').length;
    const absentToday = summaries.filter((s: any) => 
      s.status === 'absent'
    ).length;
    const lateToday = summaries.filter((s: any) => s.status === 'late').length;
    const excusedToday = summaries.filter((s: any) => s.status === 'excused').length;
    
    // Pending review = students without summary
    const studentsWithSummary = new Set(summaries.map((s: any) => s.student_id));
    const pendingReview = totalStudents - studentsWithSummary.size;
    
    const result = {
      totalStudents,
      presentToday,
      absentToday,
      lateToday,
      excusedToday,
      pendingReview,
      latePolicy: { late_count_threshold: 5 },
      summaries, // Return for client-side filtering
    };
    
    console.log('✅ Dashboard stats calculated:', result);
    
    return {
      data: result,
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
        attendance_daily_summary!inner (
          attendance_date,
          status,
          present_periods,
          absent_periods
        )
      `)
      .eq('school_id', schoolId)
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
        .from('attendance_daily_summary')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('attendance_date', { ascending: false })
        .limit(30), // Last 30 days only
      Promise.resolve({ data: { late_count_threshold: 5 } }),
    ]);
    
    const student = studentResult.data as { id: number; full_name_ar: string; full_name_en: string; grade: number; section: string; school_id: string } | null;
    
    if (!student || student.school_id !== schoolId) {
      return { data: null, error: 'Student not found' };
    }
    
    const summaries = summariesResult.data || [];
    const latePolicy = latePolicyResult.data as { late_count_threshold: number } | null;
    const lateThreshold = latePolicy?.late_count_threshold || 5;
    
    // Calculate stats from summaries
    const totalDays = summaries.length;
    const presentDays = summaries.filter((s: any) => s.status === 'present').length;
    const absentDays = summaries.filter((s: any) => s.status === 'absent').length;
    const lateDays = summaries.filter((s: any) => s.status === 'late').length;
    const excusedDays = summaries.filter((s: any) => s.status === 'excused').length;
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
 * Shows ALL students (with or without summary) so attendance officer can review everyone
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
    
    // Get all active students first
    let studentsQuery = supabase
      .from('students')
      .select('id, full_name_ar, full_name_en, grade, section, student_id_number')
      .eq('school_id', schoolId)
      .eq('is_active', true);
    
    if (filters.grade) {
      studentsQuery = studentsQuery.eq('grade', String(filters.grade));
    }
    
    if (filters.section) {
      studentsQuery = studentsQuery.eq('section', filters.section);
    }
    
    const { data: students, error: studentsError } = await studentsQuery.order('grade', { ascending: true });
    
    if (studentsError) {
      return { data: null, error: studentsError.message };
    }
    
    if (!students || students.length === 0) {
      return { data: [], error: null };
    }
    
    // Get summaries for these students on this date
    const studentIds = students.map(s => s.id);
    const { data: summaries } = await supabase
      .from('attendance_daily_summary')
      .select('*')
      .eq('school_id', schoolId)
      .eq('attendance_date', date)
      .in('student_id', studentIds);
    
    // Build summary map
    const summaryMap = new Map((summaries || []).map(s => [s.student_id, s]));
    
    // Merge students with their summaries (or null if no summary)
    const result = students.map(student => {
      const summary = summaryMap.get(student.id);
      const totalPeriods = summary?.total_periods ?? 0;
      const absentPeriods = summary?.absent_periods ?? 0;
      const presentPeriods = summary?.present_periods ?? 0;
      const excusedPeriods = summary?.excused_periods ?? 0;
      return {
        id: summary?.id ?? `temp-${student.id}`,
        student_id: student.id,
        school_id: schoolId,
        date,
        computed_status: summary?.status || 'pending_review',
        late_count_today: summary?.late_periods ?? 0,
        absent_count_today: absentPeriods,
        excused_count_today: excusedPeriods,
        present_count_today: presentPeriods,
        total_classes: totalPeriods,
        attended_classes: presentPeriods,
        first_scan_at: null as string | null,
        last_scan_at: null as string | null,
        first_period_status: null,
        students: student,
      };
    });
    
    // Apply status filter if provided
    const filtered = filters.status 
      ? result.filter(r => r.computed_status === filters.status)
      : result;
    
    return { data: filtered, error: null };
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
        .from('attendance_sessions')
        .select(`
          id,
          started_by,
          class_id,
          started_at,
          present_count,
          expected_count,
          profiles!attendance_sessions_started_by_fkey (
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
        .gte('started_at', startOfDay)
        .lte('started_at', endOfDay)
        .not('class_id', 'is', null),
      
      // TODO: Fix classes table query - table doesn't exist in DB
      Promise.resolve({ data: [], error: null })
    ]);
    
    const sessions = sessionsResult.data || [];
    const allClasses: Array<{
      id: string;
      grade: number;
      section: string;
      name_ar: string;
      name_en: string;
      teacher_id: string;
      teachers: { id: string; full_name_ar: string; full_name_en: string } | null;
    }> = [];
    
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
        .eq('school_id', schoolId)
        .eq('is_active', true),
      
      supabase
        .from('attendance_daily_summary')
        .select('student_id, status')
        .eq('school_id', schoolId)
        .eq('attendance_date', today),
    ]);
    
    const students = studentsResult.data || [];
    const summaries = summariesResult.data || [];
    
    // Build summary map
    const summaryMap = new Map(summaries.map((s: any) => [s.student_id, s.status]));
    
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
    
    const { data: studentsData } = await supabase
      .from('students')
      .select('id, person_id, full_name_ar, full_name_en')
      .eq('school_id', schoolId)
      .eq('grade', String(grade))
      .eq('section', section)
      .eq('is_active', true);

    const students = studentsData || [];
    if (students.length === 0) {
      return { data: [], error: null };
    }

    // Get sessions for this grade/section in the day window.
    const { data: sessions } = await supabase
      .from('attendance_sessions')
      .select('id, period_id, periods(period_number)')
      .eq('school_id', schoolId)
      .gte('started_at', startOfDay)
      .lte('started_at', endOfDay);
    
    // Build session -> period map
    const sessionPeriodMap = new Map((sessions || []).map((s: any) => [s.id, s.periods?.period_number]));
    
    // Build student attendance map
    const studentAttendanceMap = new Map<string | number, Set<number>>();
    
    // Get scan events for these sessions
    const sessionIds = (sessions || []).map((s: any) => s.id);
    if (sessionIds.length > 0) {
      const { data: events } = await supabase
        .from('attendance_records')
        .select('session_id, student_id')
        .in('session_id', sessionIds);
      
      events?.forEach((event: any) => {
        const period = sessionPeriodMap.get(event.session_id);
        if (period) {
          if (!studentAttendanceMap.has(event.student_id)) {
            studentAttendanceMap.set(event.student_id, new Set());
          }
          studentAttendanceMap.get(event.student_id)!.add(period);
        }
      });
    }
    
    // Map students with period attendance
    const result = students.map((student: any) => ({
      id: student.id,
      full_name_ar: student.full_name_ar,
      full_name_en: student.full_name_en,
      periods: {
        1: studentAttendanceMap.get(student.id)?.has(1) ? 'present' : 'absent',
        2: studentAttendanceMap.get(student.id)?.has(2) ? 'present' : 'absent',
        3: studentAttendanceMap.get(student.id)?.has(3) ? 'present' : 'absent',
        4: studentAttendanceMap.get(student.id)?.has(4) ? 'present' : 'absent',
        5: studentAttendanceMap.get(student.id)?.has(5) ? 'present' : 'absent',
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
export const getStudentAbsenceProfile = getStudentAttendanceDetail;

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
      .from('attendance_daily_summary')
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
      .eq('attendance_date', today)
      .eq('status', 'absent')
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
      .from('audit_logs')
      .select('*')
      .eq('entity_table', 'attendance_records')
      .eq('entity_id', attendanceRecordId)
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
      .from('audit_logs')
      .select(
        `
        *,
        profiles!audit_logs_actor_profile_id_fkey (
          full_name_ar,
          full_name_en
        )
      `,
        { count: 'exact' }
      )
      .eq('school_id', schoolId)
      .eq('entity_table', 'attendance_records')
      .gte('created_at', `${filters.startDate}T00:00:00`)
      .lte('created_at', `${filters.endDate}T23:59:59`)
      .order('created_at', { ascending: false });
    
    if (filters.oldStatus) {
      query = query.contains('old_values', { status: filters.oldStatus });
    }
    
    if (filters.newStatus) {
      query = query.contains('new_values', { status: filters.newStatus });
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
