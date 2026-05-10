/**
 * Reusable Query Functions for Attendance
 * Real schema:
 *   attendance_sessions: id, school_id, academic_year_id, class_id, section_id,
 *     period_id, attendance_date, started_by, finalized_by, status, present_count,
 *     expected_count, started_at, finalized_at.
 *   attendance_records: id, school_id, session_id, student_id, status, source,
 *     scanned_card_id, marked_by, marked_at, notes.
 *   teacher_schedules: id, school_id, teacher_profile_id, class_id, section_id,
 *     period_id, academic_year_id, day_of_week, is_active.
 *   periods: starts_at, ends_at (NOT start_time/end_time).
 */

import { createClient } from '@/lib/supabase/server'
import { getCurrentUserSchoolId } from './students'
import { cachedQuery } from '@/lib/cache/supabase-turso-adapter'

export interface AttendanceSession {
  id: string
  school_id: string
  class_id: string | null
  section_id: string | null
  period_id: string | null
  attendance_date: string
  status: string
  present_count: number | null
  expected_count: number | null
  started_at: string | null
  finalized_at: string | null
}

export interface ScheduleClass {
  id: string
  period_number: number
  subject: string
  class_id: string
  section_id: string
  start_time: string
  end_time: string
  session_id: string | null
  attendance_taken: boolean
  present_count: number
  total_students: number
  status: 'past' | 'current' | 'upcoming'
}

/**
 * Get today's attendance sessions for current user's school
 */
export async function getTodaysSessions(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || (await getCurrentUserSchoolId())
  if (!effectiveSchoolId) {
    throw new Error('No school ID found')
  }

  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await cachedQuery(
    supabase,
    'attendance_sessions',
    effectiveSchoolId,
    async () => {
      const result = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('school_id', effectiveSchoolId)
        .eq('attendance_date', today)
        .order('started_at', { ascending: false })
      return { data: result.data, error: result.error }
    },
    { ttl: 60, resourceType: 'attendance', cacheKey: `todays_sessions:${today}` }
  )

  if (error) throw error
  return data as any as AttendanceSession[]
}

/**
 * Get teacher's schedule for today with attendance status
 */
export async function getTeacherScheduleToday(): Promise<ScheduleClass[]> {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id')
    .eq('auth_user_id', user.id)
    .maybeSingle()

  if (!(profile as any)?.school_id) {
    throw new Error('No school ID found')
  }

  const schoolId = (profile as any).school_id as string
  const teacherProfileId = (profile as any).id as string

  const today = new Date()
  const dayOfWeek = today.getDay()

  const { data: schedule, error: scheduleError } = await supabase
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
    .eq('school_id', schoolId)
    .eq('teacher_profile_id', teacherProfileId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)

  if (scheduleError) throw scheduleError
  if (!schedule) return []

  const todayStr = today.toISOString().split('T')[0]

  const scheduleWithStatus: ScheduleClass[] = await Promise.all(
    (schedule || []).map(async (cls: any) => {
      const period = cls.periods || {}

      const { data: sessions } = await supabase
        .from('attendance_sessions')
        .select('id, status, present_count, expected_count')
        .eq('school_id', schoolId)
        .eq('class_id', cls.class_id)
        .eq('section_id', cls.section_id)
        .eq('period_id', cls.period_id)
        .eq('attendance_date', todayStr)
        .order('started_at', { ascending: false })
        .limit(1)

      const session = (sessions?.[0] as any) || null
      const attendanceTaken = session?.status === 'completed' || session?.status === 'finalized'

      const { count: totalStudents } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('class_id', cls.class_id)
        .eq('section_id', cls.section_id)
        .eq('is_active', true)

      const now = new Date()
      const currentTime = now.toTimeString().slice(0, 5) // HH:MM
      const startTime = (period.starts_at || '') as string
      const endTime = (period.ends_at || '') as string

      let status: 'past' | 'current' | 'upcoming' = 'upcoming'
      if (currentTime >= endTime) status = 'past'
      else if (currentTime >= startTime && currentTime < endTime) status = 'current'

      return {
        id: cls.id as string,
        period_number: period.period_number || 0,
        subject: period.name || '',
        class_id: cls.class_id as string,
        section_id: cls.section_id as string,
        start_time: startTime,
        end_time: endTime,
        session_id: session?.id || null,
        attendance_taken: attendanceTaken,
        present_count: session?.present_count || 0,
        total_students: totalStudents || 0,
        status,
      }
    })
  )

  return scheduleWithStatus
}

/**
 * Get attendance records for a session
 */
export async function getAttendanceLogsBySession(sessionId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('attendance_records')
    .select(`
      *,
      students (
        id,
        full_name_en,
        full_name_ar,
        student_number
      )
    `)
    .eq('session_id', sessionId)
    .order('marked_at')

  if (error) throw error
  return data
}

/**
 * Get attendance records for a student
 */
export async function getAttendanceLogsByStudent(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('attendance_records')
    .select(`
      *,
      attendance_sessions (
        id,
        class_id,
        section_id,
        period_id,
        attendance_date,
        started_at
      )
    `)
    .eq('student_id', studentId)
    .order('marked_at', { ascending: false })

  if (startDate) query = query.gte('marked_at', startDate)
  if (endDate) query = query.lte('marked_at', endDate)

  const { data, error } = await query
  if (error) throw error
  return data
}

/**
 * Get attendance statistics for a class/section.
 */
export async function getClassAttendanceStats(
  schoolId: string,
  classId: string,
  sectionId: string,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  const today = new Date().toISOString().split('T')[0]
  const effectiveStartDate = startDate || today
  const effectiveEndDate = endDate || today

  const { data: classStatsData, error: classStatsError } = await cachedQuery(
    supabase,
    'attendance_class_stats',
    schoolId,
    async () => {
      const { data: sessions, error: sessionsError } = await supabase
        .from('attendance_sessions')
        .select('id, present_count, expected_count, attendance_date')
        .eq('school_id', schoolId)
        .eq('class_id', classId)
        .eq('section_id', sectionId)
        .gte('attendance_date', effectiveStartDate)
        .lte('attendance_date', effectiveEndDate)

      if (sessionsError) return { data: null, error: sessionsError }

      const { count: totalStudents, error: totalStudentsError } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('class_id', classId)
        .eq('section_id', sectionId)
        .eq('is_active', true)

      if (totalStudentsError) return { data: null, error: totalStudentsError }

      return {
        data: {
          sessions: sessions || [],
          totalStudents: totalStudents || 0,
        },
        error: null,
      }
    },
    {
      ttl: 120,
      resourceType: 'attendance',
      cacheKey: `class_stats:${classId}:${sectionId}:${effectiveStartDate}:${effectiveEndDate}`,
    }
  )

  if (classStatsError || !classStatsData) {
    throw classStatsError || new Error('Failed to load class stats')
  }

  const sessions = classStatsData.sessions as Array<{ id: string; present_count: number | null; expected_count: number | null }>
  const totalStudents = classStatsData.totalStudents as number

  const totalSessions = sessions?.length || 0
  const totalPresent = (sessions as any[])?.reduce((sum: number, s: any) => sum + (s.present_count || 0), 0) || 0
  const averageAttendance = totalSessions > 0 ? totalPresent / totalSessions : 0
  const attendanceRate = totalStudents && totalStudents > 0
    ? (averageAttendance / totalStudents) * 100
    : 0

  return {
    totalSessions,
    totalStudents: totalStudents || 0,
    averageAttendance: Math.round(averageAttendance),
    attendanceRate: Math.round(attendanceRate),
  }
}

/**
 * Get students for a class session (for scanner UI).
 */
export async function getStudentsForSession(
  schoolId: string,
  classId: string,
  sectionId: string,
  sessionId?: string
) {
  const supabase = await createClient()

  const { data, error } = await cachedQuery(
    supabase,
    'students',
    schoolId,
    async () => {
      const { data: students, error: studentsError } = await supabase
        .from('students')
        .select('id, full_name_en, full_name_ar, student_number, class_id, section_id')
        .eq('school_id', schoolId)
        .eq('class_id', classId)
        .eq('section_id', sectionId)
        .eq('is_active', true)
        .order('full_name_ar')

      if (studentsError) return { data: null, error: studentsError }

      let scannedStudentIds: string[] = []
      if (sessionId) {
        const { data: records } = await supabase
          .from('attendance_records')
          .select('student_id, status')
          .eq('session_id', sessionId)
          .in('status', ['present', 'late'])

        scannedStudentIds = (records as any[])?.map((e: any) => e.student_id) || []
      }

      return {
        data: (students as any[])?.map((s: any) => ({
          id: s.id,
          name: s?.full_name_ar || s.full_name_en || 'Unknown',
          nameEn: s.full_name_en,
          nameAr: s?.full_name_ar,
          studentId: s.student_number,
          photo: null, // TODO: schema does not have photo_url
          classId: s.class_id,
          sectionId: s.section_id,
          isPresent: scannedStudentIds.includes(s.id),
        })) || [],
        error: null,
      }
    },
    {
      ttl: sessionId ? 30 : 300,
      resourceType: 'students',
      cacheKey: `session_students:${classId}:${sectionId}:${sessionId || 'none'}`,
    }
  )

  if (error) throw error
  return data || []
}

/**
 * Get student attendance history
 * @deprecated Use getAttendanceLogsByStudent instead
 */
export async function getStudentAttendanceHistory(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  return getAttendanceLogsByStudent(studentId, startDate, endDate)
}
