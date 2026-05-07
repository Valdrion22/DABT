/**
 * Teacher Schedule Queries
 * Fetches teacher's daily schedule with attendance status
 */

import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';

export interface ScheduleClass {
  id: number;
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
 * Get teacher's schedule for a specific day with attendance status
 */
export async function getTeacherScheduleForDay(
  teacherId: string,
  date: Date = new Date()
): Promise<ScheduleClass[]> {
  const supabase = await createClient();
  
  // Get day of week (0 = Sunday, 6 = Saturday)
  const dayOfWeek = date.getDay();
  
  // DEBUG: Log the date and day of week
  console.log('Schedule query:', {
    teacherId,
    date: date.toISOString(),
    dayOfWeek,
    dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek]
  });
  
  // Get current time for status determination
  const now = new Date();
  const currentTime = now.toTimeString().split(' ')[0]; // HH:MM:SS format
  const isToday = date.toDateString() === now.toDateString();
  
  // DEBUG: First, check if ANY class_sessions exist
  const { data: allSessions, error: allError } = await supabase
    .from('class_sessions')
    .select('id, teacher_id, day_of_week')
    .limit(5);
  
  console.log('All sessions check:', {
    count: allSessions?.length || 0,
    sample: allSessions,
    error: allError?.message
  });
  
  // DEBUG: Check if this specific teacher has ANY classes
  const { data: teacherSessions, error: teacherError } = await supabase
    .from('class_sessions')
    .select('id, day_of_week, subject')
    .eq('started_by', teacherId);
  
  console.log('Teacher sessions check:', {
    teacherId,
    count: teacherSessions?.length || 0,
    byDay: teacherSessions?.reduce((acc: any, s: any) => {
      acc[String(s.day_of_week)] = (acc[String(s.day_of_week)] || 0) + 1;
      return acc;
    }, {}),
    error: teacherError?.message
  });
  
  // Fetch teacher's class sessions for the day
  // Use service client to bypass RLS for the JOIN with schedule_templates
  const serviceClient = createServiceClient();
  const { data: classSessions, error: sessionsError } = await serviceClient
    .from('class_sessions')
    .select(`
      id,
      subject,
      grade,
      section,
      room,
      period_id,
      day_of_week,
      teacher_id,
      schedule_templates (
        id,
        period_number,
        period_name,
        start_time,
        end_time,
        period_type
      )
    `)
    .eq('started_by', teacherId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true);

  console.log('Class sessions result:', {
    error: sessionsError?.message,
    count: classSessions?.length || 0,
    firstSession: classSessions?.[0],
    allSessions: classSessions,
    queryParams: { teacherId, dayOfWeek }
  });

  if (sessionsError) {
    console.error('❌ Error fetching class sessions:', sessionsError);
    return [];
  }

  if (!classSessions || classSessions.length === 0) {
    console.warn('⚠️ No class sessions found');
    return [];
  }

  // Filter out sessions without schedule templates and log them
  const sessionsWithoutTemplates = classSessions.filter((s: any) => !s.schedule_templates);
  if (sessionsWithoutTemplates.length > 0) {
    console.warn('⚠️ Sessions without schedule_templates:', {
      count: sessionsWithoutTemplates.length,
      periodIds: sessionsWithoutTemplates.map((s: any) => s.period_id)
    });
  }

  // Get attendance sessions for today
  const { data: scanSessions, error: scanError } = await supabase
    .from('attendance_sessions')
    .select('*')
    .eq('started_by', teacherId)
    .eq('attendance_date', date.toISOString().split('T')[0])
    .in('status', ['active', 'completed']);

  if (scanError) {
    console.error('Error fetching scan sessions:', scanError);
  }

  // Ensure scanSessions is an array with proper typing
  type ScanSession = {
    id: string;
    grade: string;
    section: string;
    subject: string;
    period_number: number;
    present_count: number;
    absent_count: number;
    late_count: number;
    total_students: number;
  };
  
  const scanSessionsArray: ScanSession[] = (scanSessions || []) as ScanSession[];

  // Map class sessions to schedule with attendance info
  // Skip sessions without schedule templates
  const schedule: ScheduleClass[] = classSessions
    .filter((session: any) => session.schedule_templates !== null)
    .map((session: any) => {
    const template = session.schedule_templates;
    
    // Find matching scan session
    const scanSession = scanSessionsArray.find(
      (scan) =>
        scan.grade === session.grade &&
        scan.section === session.section &&
        scan.subject === session.subject &&
        scan.period_number === template.period_number
    );

    // Determine status (past, current, upcoming)
    let status: 'past' | 'current' | 'upcoming' = 'upcoming';
    if (isToday) {
      if (currentTime >= template.end_time) {
        status = 'past';
      } else if (currentTime >= template.start_time && currentTime < template.end_time) {
        status = 'current';
      }
    } else if (date < now) {
      status = 'past';
    }

    return {
      id: session.id,
      period_number: template.period_number,
      period_name: template.period_name,
      start_time: template.start_time,
      end_time: template.end_time,
      subject: session.subject,
      grade: session.grade,
      section: session.section,
      room: session.room,
      session_id: scanSession?.id || null,
      attendance_taken: !!scanSession,
      present_count: scanSession?.present_count || 0,
      absent_count: scanSession?.absent_count || 0,
      late_count: scanSession?.late_count || 0,
      total_students: scanSession?.total_students || 0,
      status,
    };
  });

  return schedule;
}

/**
 * Get teacher's upcoming classes (next 3 classes)
 */
export async function getTeacherUpcomingClasses(
  teacherId: string
): Promise<ScheduleClass[]> {
  const schedule = await getTeacherScheduleForDay(teacherId);
  
  // Filter to current and upcoming classes only
  const upcomingClasses = schedule.filter(
    (cls) => cls.status === 'current' || cls.status === 'upcoming'
  );
  
  // Return next 3 classes
  return upcomingClasses.slice(0, 3);
}

/**
 * Check if teacher has any classes that need attendance
 */
export async function getClassesNeedingAttendance(
  teacherId: string
): Promise<ScheduleClass[]> {
  const schedule = await getTeacherScheduleForDay(teacherId);
  
  // Return past and current classes without attendance
  return schedule.filter(
    (cls) => (cls.status === 'past' || cls.status === 'current') && !cls.attendance_taken
  );
}
