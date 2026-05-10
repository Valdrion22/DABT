/**
 * Dashboard Queries
 * Single-query approach for all dashboard data
 *
 * Schema notes:
 * - Use teacher_schedules + periods for schedule (not class_sessions/schedule_templates)
 * - exit_requests.status enum is exit_status: open|returned|cancelled|overdue (NOT pending)
 * - behavior_records has no resolution_status (use behavior_type='negative' as proxy)
 * - attendance_sessions tracks present_count / expected_count by date
 */

import { createClient } from '@/lib/supabase/server';
import { cache } from 'react';

export interface DashboardData {
  role: string;
  stats: {
    totalStudents: number;
    attendanceRate: number;
    studentsMarked: number;
    classesToday: number;
    needsAttention: number;
    pendingExits: number;
    pendingIncidents: number;
  };
  schedule?: ScheduleClass[];
  activity?: ActivityItem[];
}

export interface ScheduleClass {
  id: string;
  period_number: number;
  period_name: string;
  start_time: string;
  end_time: string;
  subject: string;
  class_id: string;
  section_id: string;
  room: string | null;
  attendance_taken: boolean;
  present_count: number;
  absent_count: number;
  late_count: number;
  total_students: number;
  status: 'past' | 'current' | 'upcoming';
}

export interface ActivityItem {
  type: 'attendance' | 'behavior' | 'exit';
  student: string;
  timestamp: string;
}

/**
 * Get dashboard data depending on role.
 * `userId` here refers to the auth user UUID; we resolve profile.id (teacher_profile_id) ourselves.
 */
export const getDashboardDataOptimized = cache(async (userId: string, schoolId: string, role: string): Promise<DashboardData> => {
  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];
  const dayOfWeek = new Date().getDay();

  if (role === 'teacher') {
    return getTeacherDashboardOptimized(supabase, userId, schoolId, today, dayOfWeek);
  }

  if (role === 'attendance_officer' || role === 'absence_officer') {
    return getAttendanceOfficerDashboardOptimized(supabase, schoolId, today);
  }

  return getBasicDashboardStats(supabase, schoolId, today);
});

async function resolveTeacherProfileId(supabase: any, userId: string): Promise<string | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('auth_user_id', userId)
    .maybeSingle();
  return (profile as any)?.id || null;
}

async function getTeacherDashboardOptimized(
  supabase: any,
  userId: string,
  schoolId: string,
  today: string,
  dayOfWeek: number
): Promise<DashboardData> {
  const teacherProfileId = await resolveTeacherProfileId(supabase, userId);

  if (!teacherProfileId) {
    return {
      role: 'teacher',
      stats: {
        totalStudents: 0,
        attendanceRate: 0,
        studentsMarked: 0,
        classesToday: 0,
        needsAttention: 0,
        pendingExits: 0,
        pendingIncidents: 0,
      },
      schedule: [],
      activity: [],
    };
  }

  // Schedule rows for today
  const { data: scheduleRows } = await supabase
    .from('teacher_schedules')
    .select(`
      id,
      class_id,
      section_id,
      period_id,
      day_of_week,
      periods (
        period_number,
        name,
        starts_at,
        ends_at
      )
    `)
    .eq('teacher_profile_id', teacherProfileId)
    .eq('school_id', schoolId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true);

  // All today's attendance sessions for this teacher
  const { data: attendanceData } = await supabase
    .from('attendance_sessions')
    .select('class_id, section_id, period_id, present_count, expected_count, status')
    .eq('school_id', schoolId)
    .eq('started_by', teacherProfileId)
    .eq('attendance_date', today);

  // Student counts per class/section
  const { data: studentRows } = await supabase
    .from('students')
    .select('class_id, section_id')
    .eq('school_id', schoolId)
    .eq('is_active', true);

  const attendanceMap = new Map<string, any>();
  (attendanceData || []).forEach((a: any) => {
    attendanceMap.set(`${a.class_id}-${a.section_id}-${a.period_id}`, a);
  });

  const countMap = new Map<string, number>();
  (studentRows || []).forEach((s: any) => {
    const key = `${s.class_id}-${s.section_id}`;
    countMap.set(key, (countMap.get(key) || 0) + 1);
  });

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);

  const schedule: ScheduleClass[] = (scheduleRows || []).map((row: any) => {
    const period = row.periods || {};
    const classKey = `${row.class_id}-${row.section_id}`;
    const attKey = `${row.class_id}-${row.section_id}-${row.period_id}`;
    const attendance = attendanceMap.get(attKey);
    const totalStudents = countMap.get(classKey) || 0;

    let status: 'past' | 'current' | 'upcoming' = 'upcoming';
    const startsAt = period.starts_at || '';
    const endsAt = period.ends_at || '';
    if (currentTime >= endsAt) status = 'past';
    else if (currentTime >= startsAt && currentTime < endsAt) status = 'current';

    return {
      id: row.id,
      period_number: period.period_number || 0,
      period_name: period.name || '',
      start_time: startsAt,
      end_time: endsAt,
      subject: period.name || '',
      class_id: row.class_id,
      section_id: row.section_id,
      room: null, // TODO: schema does not have room column
      attendance_taken: !!attendance,
      present_count: attendance?.present_count || 0,
      absent_count: Math.max(0, (attendance?.expected_count || 0) - (attendance?.present_count || 0)),
      late_count: 0, // TODO: schema does not break out late_count on session
      total_students: totalStudents,
      status,
    };
  });

  let totalStudents = 0;
  let studentsMarked = 0;
  schedule.forEach(cls => {
    totalStudents += cls.total_students;
    if (cls.attendance_taken) {
      studentsMarked += cls.present_count + cls.absent_count + cls.late_count;
    }
  });

  const attendanceRate = totalStudents > 0 ? Math.round((studentsMarked / totalStudents) * 100) : 0;

  const [exitsResult, incidentsResult] = await Promise.all([
    supabase
      .from('exit_requests')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('status', 'open'),
    supabase
      .from('behavior_records')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('behavior_type', 'negative'),
  ]);

  const { data: recentExits } = await supabase
    .from('exit_requests')
    .select('id, created_at, students!inner(full_name_ar, full_name_en)')
    .eq('school_id', schoolId)
    .gte('created_at', `${today}T00:00:00`)
    .order('created_at', { ascending: false })
    .limit(5);

  const activity: ActivityItem[] = (recentExits || []).map((exit: any) => ({
    type: 'exit' as const,
    student: exit.students?.full_name_en || exit.students?.full_name_ar || 'Student',
    timestamp: exit.created_at,
  }));

  return {
    role: 'teacher',
    stats: {
      totalStudents,
      attendanceRate,
      studentsMarked,
      classesToday: schedule.length,
      needsAttention: incidentsResult?.count || 0,
      pendingExits: exitsResult?.count || 0,
      pendingIncidents: incidentsResult?.count || 0,
    },
    schedule,
    activity,
  };
}

async function getAttendanceOfficerDashboardOptimized(
  supabase: any,
  schoolId: string,
  today: string
): Promise<DashboardData> {
  // attendance_records for today (joined to attendance_sessions for date filter)
  const { data: absenceRecords } = await supabase
    .from('attendance_records')
    .select(`
      id,
      student_id,
      session_id,
      status,
      attendance_sessions!inner(attendance_date, class_id, section_id, period_id),
      students!inner(full_name_ar, full_name_en, class_id, section_id)
    `)
    .eq('school_id', schoolId)
    .eq('attendance_sessions.attendance_date', today)
    .in('status', ['absent', 'late', 'excused'])
    .limit(100);

  const unexcused = absenceRecords?.filter((r: any) => r.status === 'absent').length || 0;

  const { count: totalStudents } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true })
    .eq('school_id', schoolId)
    .eq('is_active', true);

  return {
    role: 'attendance_officer',
    stats: {
      totalStudents: totalStudents || 0,
      attendanceRate: 0,
      studentsMarked: 0,
      classesToday: 0,
      needsAttention: unexcused,
      pendingExits: 0,
      pendingIncidents: 0,
    },
    activity: [],
  };
}

async function getBasicDashboardStats(
  supabase: any,
  schoolId: string,
  _today: string
): Promise<DashboardData> {
  const [studentsResult, exitsResult, incidentsResult] = await Promise.all([
    supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true),
    supabase
      .from('exit_requests')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('status', 'open'),
    supabase
      .from('behavior_records')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('behavior_type', 'negative'),
  ]);

  return {
    role: 'other',
    stats: {
      totalStudents: studentsResult?.count || 0,
      attendanceRate: 0,
      studentsMarked: 0,
      classesToday: 0,
      needsAttention: incidentsResult?.count || 0,
      pendingExits: exitsResult?.count || 0,
      pendingIncidents: incidentsResult?.count || 0,
    },
    activity: [],
  };
}
