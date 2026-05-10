/**
 * Teacher Schedule Queries
 * Fetches teacher's daily schedule with attendance status.
 */

import { createServiceClient } from '@/lib/supabase/service';

export interface ScheduleClass {
  id: string;
  period_number: number;
  period_name: string;
  start_time: string;
  end_time: string;
  subject: string;
  grade: string;
  section: string;
  room: string | null;
  session_id: string | null;
  attendance_taken: boolean;
  present_count: number;
  absent_count: number;
  late_count: number;
  total_students: number;
  status: 'past' | 'current' | 'upcoming';
}

/**
 * Get teacher's schedule for a specific day with attendance status.
 *
 * The live schema stores assignments in teacher_schedules. Older code queried
 * class_sessions, which is not present in this database.
 */
export async function getTeacherScheduleForDay(
  teacherId: string,
  date: Date = new Date()
): Promise<ScheduleClass[]> {
  const serviceClient = createServiceClient();
  const dayOfWeek = date.getDay();
  const now = new Date();
  const currentTime = now.toTimeString().split(' ')[0];
  const isToday = date.toDateString() === now.toDateString();

  console.log('Schedule query:', {
    teacherId,
    date: date.toISOString(),
    dayOfWeek,
    dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek],
  });

  const { data: teacherProfile } = await serviceClient
    .from('profiles')
    .select('id, school_id')
    .or(`id.eq.${teacherId},auth_user_id.eq.${teacherId}`)
    .maybeSingle();

  if (!teacherProfile?.id || !teacherProfile?.school_id) {
    console.warn('No teacher profile found for schedule query:', teacherId);
    return [];
  }

  const { data: teacherSchedules, error: sessionsError } = await serviceClient
    .from('teacher_schedules')
    .select(`
      id,
      period_id,
      class_id,
      section_id,
      periods!inner (
        id,
        period_number,
        name,
        starts_at,
        ends_at,
        day_templates!inner (
          day_of_week
        )
      ),
      classes!inner (
        name,
        grades!inner (
          name
        )
      ),
      sections!inner (
        name
      )
    `)
    .eq('teacher_profile_id', teacherProfile.id)
    .eq('school_id', teacherProfile.school_id)
    .eq('is_active', true);

  console.log('Teacher schedules result:', {
    error: sessionsError?.message,
    count: teacherSchedules?.length || 0,
    firstSession: teacherSchedules?.[0],
    queryParams: { teacherId: teacherProfile.id, dayOfWeek },
  });

  if (sessionsError) {
    console.error('Error fetching teacher schedules:', sessionsError);
    return [];
  }

  const classSessions = (teacherSchedules || []).filter((session: any) => {
    const templateDay = session.periods?.day_templates?.day_of_week;
    return templateDay === null || templateDay === undefined || templateDay === dayOfWeek;
  });

  if (classSessions.length === 0) {
    console.warn('No teacher schedules found for day:', dayOfWeek);
    return [];
  }

  const dateStr = date.toISOString().split('T')[0];
  const { data: attendanceSessions, error: attendanceError } = await serviceClient
    .from('attendance_sessions')
    .select('id, class_id, section_id, period_id, present_count, expected_count, status')
    .eq('started_by', teacherProfile.id)
    .eq('attendance_date', dateStr);

  if (attendanceError) {
    console.error('Error fetching attendance sessions:', attendanceError);
  }

  const { data: students, error: studentsError } = await serviceClient
    .from('students')
    .select('class_id, section_id')
    .eq('school_id', teacherProfile.school_id)
    .eq('is_active', true);

  if (studentsError) {
    console.error('Error fetching student counts for schedule:', studentsError);
  }

  const studentCountMap = new Map<string, number>();
  (students || []).forEach((student: any) => {
    const key = `${student.class_id}-${student.section_id}`;
    studentCountMap.set(key, (studentCountMap.get(key) || 0) + 1);
  });

  const attendanceArray = (attendanceSessions || []) as Array<{
    id: string;
    class_id: string;
    section_id: string;
    period_id: string;
    present_count: number;
    expected_count: number;
    status: string;
  }>;

  return classSessions.map((session: any) => {
    const period = session.periods;
    const attendance = attendanceArray.find(
      (record) =>
        record.class_id === session.class_id &&
        record.section_id === session.section_id &&
        record.period_id === session.period_id &&
        record.status !== 'cancelled'
    );

    let status: 'past' | 'current' | 'upcoming' = 'upcoming';
    if (isToday) {
      if (currentTime >= period.ends_at) {
        status = 'past';
      } else if (currentTime >= period.starts_at && currentTime < period.ends_at) {
        status = 'current';
      }
    } else if (date < now) {
      status = 'past';
    }

    const totalStudents = studentCountMap.get(`${session.class_id}-${session.section_id}`) || 0;
    const presentCount = attendance?.present_count || 0;
    const expectedCount = attendance?.expected_count || totalStudents;

    return {
      id: session.id,
      period_number: period.period_number,
      period_name: period.name,
      start_time: period.starts_at,
      end_time: period.ends_at,
      subject: session.classes?.grades?.name || session.classes?.name || '',
      grade: session.classes?.name || session.classes?.grades?.name || '',
      section: session.sections?.name || '',
      room: null,
      session_id: attendance?.id || null,
      attendance_taken: !!attendance,
      present_count: presentCount,
      absent_count: Math.max(0, expectedCount - presentCount),
      late_count: 0,
      total_students: totalStudents,
      status,
    };
  });
}

/**
 * Get teacher's upcoming classes (next 3 classes)
 */
export async function getTeacherUpcomingClasses(
  teacherId: string
): Promise<ScheduleClass[]> {
  const schedule = await getTeacherScheduleForDay(teacherId);
  return schedule
    .filter((cls) => cls.status === 'current' || cls.status === 'upcoming')
    .slice(0, 3);
}

/**
 * Check if teacher has any classes that need attendance
 */
export async function getClassesNeedingAttendance(
  teacherId: string
): Promise<ScheduleClass[]> {
  const schedule = await getTeacherScheduleForDay(teacherId);
  return schedule.filter(
    (cls) => (cls.status === 'past' || cls.status === 'current') && !cls.attendance_taken
  );
}
