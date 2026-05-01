/**
 * Reusable Query Functions for Attendance
 * Server-side queries for attendance data
 */

import { createClient } from '@/lib/supabase/server'
import { getCurrentUserSchoolId } from './students'
import { cachedQuery } from '@/lib/cache/supabase-turso-adapter'

export interface ScanSession {
  id: string
  school_id: string
  teacher_id: number | null
  mode: 'attendance' | 'exit' | 'behavior'
  grade: string | null
  section: string | null
  subject: string | null
  period_number: number | null
  location: string
  started_at: string
  ended_at: string | null
  total_scans: number
  unique_students: number
  status: 'active' | 'completed' | 'cancelled'
  created_at: string
}

export interface ScheduleClass {
  id: string
  period_number: number
  subject: string
  grade: string
  section: string
  start_time: string
  end_time: string
  session_id: string | null
  attendance_taken: boolean
  present_count: number
  total_students: number
  status: 'past' | 'current' | 'upcoming'
}

/**
 * Get today's scan sessions for current user's school
 */
export async function getTodaysSessions(schoolId?: string) {
  const supabase = await createClient()
  const effectiveSchoolId = schoolId || await getCurrentUserSchoolId()
  if (!effectiveSchoolId) {
    throw new Error('No school ID found')
  }
  
  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await cachedQuery(
    supabase,
    'scan_sessions',
    effectiveSchoolId,
    async () => {
      const result = await supabase
        .from('scan_sessions')
        .select('*')
        .eq('school_id', effectiveSchoolId)
        .gte('started_at', `${today}T00:00:00`)
        .lte('started_at', `${today}T23:59:59`)
        .order('started_at', { ascending: false })
      return { data: result.data, error: result.error }
    },
    { ttl: 60, resourceType: 'attendance', cacheKey: `todays_sessions:${today}` }
  )

  if (error) throw error
  return data as any as ScanSession[]
}

/**
 * Get teacher's schedule for today with attendance status
 */
export async function getTeacherScheduleToday(): Promise<ScheduleClass[]> {
  const supabase = await createClient()
  // #region agent log
  fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H3',location:'src/lib/queries/attendance.ts:getTeacherScheduleToday',message:'Teacher schedule flow entered',data:{path:'attendance_schedule_today'},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    throw new Error('Unauthorized')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single()

  if (!(userData as any)?.school_id) {
    throw new Error('No school ID found')
  }

  const schoolId = (userData as any).school_id as string
  // class_sessions.teacher_id is UUID (auth user id), not integer person_id
  const teacherId = user.id

  // Get today's day of week (0 = Sunday, 6 = Saturday)
  const today = new Date()
  const dayOfWeek = today.getDay()

  // Get teacher's schedule for today
  const { data: schedule, error: scheduleError } = await supabase
    .from('class_sessions')
    .select(`
      id,
      subject,
      grade,
      section,
      schedule_templates (
        period_number,
        start_time,
        end_time
      )
    `)
    .eq('school_id', schoolId)
    .eq('teacher_id', teacherId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)
    .order('schedule_templates(period_number)')

  if (scheduleError) throw scheduleError
  if (!schedule) return []

  // Get today's date string
  const todayStr = today.toISOString().split('T')[0]

  // Map class sessions to schedule with attendance info
  const scheduleWithStatus: ScheduleClass[] = await Promise.all(
    (schedule || []).map(async (cls: any) => {
      const template = cls.schedule_templates;
      
      // Skip if no template (shouldn't happen but defensive)
      if (!template) {
        console.warn('⚠️ Class session missing schedule_templates:', cls.id);
        return null;
      }

      // Check for existing session
      const { data: sessions } = await supabase
        .from('scan_sessions')
        .select('id, status, unique_students')
        .eq('school_id', schoolId)
        .eq('grade', cls.grade)
        .eq('section', cls.section)
        .eq('period_number', template.period_number)
        .gte('started_at', `${todayStr}T00:00:00`)
        .lte('started_at', `${todayStr}T23:59:59`)
        .eq('mode', 'attendance')
        .order('started_at', { ascending: false })
        .limit(1)

      const session = sessions?.[0] as any
      const attendanceTaken = session?.status === 'completed'

      // Get total students in class
      const { count: totalStudents } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('grade', cls.grade)
        .eq('section', cls.section)
        .eq('is_active', true)
        .eq('is_deleted', false)

      // Determine if class is past, current, or upcoming
      const now = new Date()
      const currentTime = now.toTimeString().slice(0, 5) // HH:MM format
      
      let status: 'past' | 'current' | 'upcoming' = 'upcoming'
      if (currentTime >= (template.end_time as string)) {
        status = 'past'
      } else if (currentTime >= (template.start_time as string) && currentTime < (template.end_time as string)) {
        status = 'current'
      }

      return {
        id: cls.id as string,
        period_number: template.period_number as number,
        subject: cls.subject as string,
        grade: cls.grade as string,
        section: cls.section as string,
        start_time: template.start_time as string,
        end_time: template.end_time as string,
        session_id: session?.id || null,
        attendance_taken: attendanceTaken,
        present_count: session?.unique_students || 0,
        total_students: totalStudents || 0,
        status,
      }
    })
  ).then(results => results.filter((r): r is ScheduleClass => r !== null))

  return scheduleWithStatus
}

/**
 * Get attendance logs for a session
 */
export async function getAttendanceLogsBySession(sessionId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('attendance_logs')
    .select(`
      *,
      students (
        id,
        full_name_en,
        full_name_ar,
        student_id_number,
        photo_url
      )
    `)
    .eq('session_id', sessionId)
    .order('scanned_at')

  if (error) throw error
  return data
}

/**
 * Get attendance logs for a student
 */
export async function getAttendanceLogsByStudent(
  studentId: number,
  startDate?: string,
  endDate?: string
) {
  const supabase = await createClient()

  let query = supabase
    .from('attendance_logs')
    .select(`
      *,
      scan_sessions (
        id,
        grade,
        section,
        subject,
        period_number,
        started_at
      )
    `)
    .eq('student_id', studentId)
    .order('scanned_at', { ascending: false })

  if (startDate) {
    query = query.gte('scanned_at', startDate)
  }

  if (endDate) {
    query = query.lte('scanned_at', endDate)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

/**
 * Get attendance statistics for a class
 */
export async function getClassAttendanceStats(
  schoolId: string,
  grade: string,
  section: string,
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
        .from('scan_sessions')
        .select('id, unique_students, started_at')
        .eq('school_id', schoolId)
        .eq('grade', grade)
        .eq('section', section)
        .eq('mode', 'attendance')
        .eq('status', 'completed')
        .gte('started_at', `${effectiveStartDate}T00:00:00`)
        .lte('started_at', `${effectiveEndDate}T23:59:59`)

      if (sessionsError) return { data: null, error: sessionsError }

      const { count: totalStudents, error: totalStudentsError } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('grade', grade)
        .eq('section', section)
        .eq('is_active', true)
        .eq('is_deleted', false)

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
      cacheKey: `class_stats:${grade}:${section}:${effectiveStartDate}:${effectiveEndDate}`,
    }
  )

  if (classStatsError || !classStatsData) throw classStatsError || new Error('Failed to load class stats')

  const sessions = classStatsData.sessions as Array<{ id: string; unique_students: number | null; started_at: string }>
  const totalStudents = classStatsData.totalStudents as number

  const totalSessions = sessions?.length || 0
  const totalPresent = (sessions as any[])?.reduce((sum: number, s: any) => sum + (s.unique_students || 0), 0) || 0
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
 * Get students for a class session (for scanner)
 */
export async function getStudentsForSession(
  schoolId: string,
  grade: string,
  section: string,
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
        .select('id, person_id, full_name_en, full_name_ar, student_id_number, photo_url, grade, section')
        .eq('school_id', schoolId)
        .eq('grade', grade)
        .eq('section', section)
        .eq('is_active', true)
        .eq('is_deleted', false)
        .order('full_name_ar')

      if (studentsError) return { data: null, error: studentsError }

      let scannedPersonIds: number[] = []
      if (sessionId) {
        const { data: scanEvents } = await supabase
          .from('scan_events')
          .select('person_id')
          .eq('session_id', sessionId)

        scannedPersonIds = (scanEvents as any[])?.map((e: any) => e.person_id) || []
      }

      return {
        data: (students as any[])?.map((s: any) => ({
          id: s.person_id?.toString() || s.id.toString(),
          name: s?.full_name_ar || s.full_name_en || 'Unknown',
          nameEn: s.full_name_en,
          nameAr: s?.full_name_ar,
          studentId: s.student_id_number,
          photo: s.photo_url,
          grade: s.grade,
          section: s.section,
          isPresent: scannedPersonIds.includes(s.person_id || 0),
        })) || [],
        error: null,
      }
    },
    {
      ttl: sessionId ? 30 : 300,
      resourceType: 'students',
      cacheKey: `session_students:${grade}:${section}:${sessionId || 'none'}`,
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
  studentId: number,
  startDate?: string,
  endDate?: string
) {
  return getAttendanceLogsByStudent(studentId, startDate, endDate);
}
