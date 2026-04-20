/**
 * Attendance Service - Supabase Integration
 * Handles all attendance-related database operations
 */

import { createClient } from '@/lib/supabase/server';

export interface Student {
  id: string; // person_id for scanning
  studentDbId: number; // database ID
  nameEn: string;
  nameAr: string;
  studentId: string;
  grade: string;
  section: string;
  isPresent: boolean;
  scannedAt?: string;
}

export interface ScanSession {
  id: string;
  schoolId: string;
  teacherId: number;
  mode: 'attendance' | 'exit' | 'behavior';
  grade?: string;
  section?: string;
  subject?: string;
  periodNumber?: number;
  location?: string;
  startedAt: string;
  endedAt?: string;
  status: 'active' | 'completed' | 'cancelled';
  totalScans: number;
  uniqueStudents: number;
}

export interface ScanEvent {
  id: string;
  sessionId: string;
  personId: number;
  timestamp: string;
  scannerLocation?: string;
  cardType: 'standard' | 'pulse';
  hmacValid: boolean;
}

export interface AttendanceStats {
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  attendanceRate: number;
}

/**
 * Get students for a class
 */
export async function getStudentsForClass(
  grade: string,
  section: string,
  sessionId?: string
): Promise<{ students: Student[]; total: number }> {
  const supabase = await createClient();

  // Get current user (secure method)
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  // Get school_id from users table
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('school_id')
    .eq('id', user.id)
    .single();

  if (userDataError || !userData || !(userData as any).school_id) {
    throw new Error('No school ID found for user');
  }

  const schoolId = (userData as any).school_id;

  // Get students for this class
  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select('id, person_id, full_name_ar, full_name_en, student_id_number, grade, section')
    .eq('school_id', schoolId)
    .eq('grade', grade)
    .eq('section', section)
    .eq('is_active', true)
    .order('full_name_ar');

  if (studentsError) {
    throw new Error('Failed to fetch students');
  }

  // If session ID provided, get existing attendance
  let attendanceMap: Record<number, { scannedAt: string; isPresent: boolean }> = {};
  if (sessionId) {
    const { data: scanEvents } = await supabase
      .from('scan_events')
      .select('person_id, timestamp')
      .eq('session_id', sessionId)
      .eq('school_id', schoolId);

    if (scanEvents) {
      attendanceMap = scanEvents.reduce((acc: Record<number, { scannedAt: string; isPresent: boolean }>, record: any) => {
        acc[record.person_id] = {
          scannedAt: record.timestamp,
          isPresent: true,
        };
        return acc;
      }, {});
    }
  }

  // Map students to scanner format
  const mappedStudents: Student[] = (students || []).map((student: any) => ({
    id: String(student.person_id), // Use person_id for scanning
    studentDbId: student.id, // Keep database ID for reference
    nameEn: student.full_name_en || student.full_name_ar,
    nameAr: student.full_name_ar,
    studentId: student.student_id_number || `S${String(student.id).padStart(3, '0')}`,
    grade: student.grade,
    section: student.section,
    isPresent: !!attendanceMap[student.person_id],
    scannedAt: attendanceMap[student.person_id]?.scannedAt,
  }));

  return {
    students: mappedStudents,
    total: mappedStudents.length,
  };
}

/**
 * Create a new scan session
 */
export async function createScanSession(
  mode: 'attendance' | 'exit' | 'behavior',
  classData?: {
    grade: string;
    section: string;
    subject: string;
    period: number;
  }
): Promise<string> {
  const supabase = await createClient();

  // Get current user (secure method)
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  const userId = user.id;

  // Get school_id from users table
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('school_id')
    .eq('id', userId)
    .single();

  if (userDataError || !userData || !(userData as any).school_id) {
    throw new Error('No school ID found for user');
  }

  const schoolId = (userData as any).school_id;

  // Get teacher info
  const { data: teacher } = await supabase
    .from('users')
    .select('person_id')
    .eq('id', userId)
    .single();

  if (!teacher || !(teacher as any).person_id) {
    throw new Error('Teacher not found');
  }

  // Create new scan session
  const { data: newSession, error: sessionError } = await supabase
    .from('scan_sessions')
    .insert({
      school_id: schoolId,
      teacher_id: (teacher as any).person_id,
      mode,
      grade: classData?.grade,
      section: classData?.section,
      subject: classData?.subject,
      period_number: classData?.period,
      started_at: new Date().toISOString(),
      location: classData ? `Grade ${classData.grade}-${classData.section}` : mode,
      status: 'active',
    } as any)
    .select('id')
    .single();

  if (sessionError || !newSession || !(newSession as any).id) {
    throw new Error('Failed to create session');
  }

  return (newSession as any).id;
}

/**
 * Save scan events for a session
 */
export async function saveScanEvents(
  sessionId: string,
  scannedPersonIds: number[]
): Promise<{ saved: number }> {
  const supabase = await createClient();

  // Get current user (secure method)
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  // Get school_id from users table
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('school_id')
    .eq('id', user.id)
    .single();

  if (userDataError || !userData || !(userData as any).school_id) {
    throw new Error('No school ID found for user');
  }

  const schoolId = (userData as any).school_id;

  // Get session info for location
  const { data: session } = await supabase
    .from('scan_sessions')
    .select('location, grade, section')
    .eq('id', sessionId)
    .single();

  const location = session && (session as any).location ? (session as any).location : 'Scanner';

  // Create scan events for each scanned student
  const scanEvents = scannedPersonIds.map((personId) => ({
    session_id: sessionId,
    person_id: personId,
    school_id: schoolId,
    scanner_location: location,
    timestamp: new Date().toISOString(),
    card_type: 'standard' as const,
    hmac_valid: true,
  }));

  const { data: savedEvents, error: saveError } = await supabase
    .from('scan_events')
    .insert(scanEvents as any)
    .select();

  if (saveError) {
    throw new Error('Failed to save scan events');
  }

  return { saved: savedEvents?.length || 0 };
}

/**
 * Complete a scan session
 */
export async function completeScanSession(
  sessionId: string,
  totalScans: number,
  uniqueStudents: number
): Promise<void> {
  const supabase = await createClient();

  const updateData: Record<string, any> = {
    ended_at: new Date().toISOString(),
    total_scans: totalScans,
    unique_students: uniqueStudents,
    status: 'completed',
  };

  // @ts-expect-error - Supabase type inference issue with never type
  const { error } = await supabase
    .from('scan_sessions')
    .update(updateData)
    .eq('id', sessionId);

  if (error) {
    throw new Error('Failed to complete session');
  }
}

/**
 * Get attendance statistics for a session
 */
export async function getAttendanceStats(sessionId: string): Promise<AttendanceStats> {
  const supabase = await createClient();

  const { data: session } = await supabase
    .from('scan_sessions')
    .select('grade, section, total_students, unique_students')
    .eq('id', sessionId)
    .single();

  if (!session) {
    throw new Error('Session not found');
  }

  const totalStudents = ((session as any).total_students as number) || 0;
  const presentCount = ((session as any).unique_students as number) || 0;
  const absentCount = totalStudents - presentCount;
  const attendanceRate = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;

  return {
    totalStudents,
    presentCount,
    absentCount,
    lateCount: 0, // TODO: Implement late detection
    attendanceRate,
  };
}

/**
 * Get today's attendance sessions
 */
export async function getTodaysSessions(): Promise<ScanSession[]> {
  const supabase = await createClient();

  // Get current user (secure method)
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  // Get school_id from users table
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('school_id')
    .eq('id', user.id)
    .single();

  if (userDataError || !userData || !(userData as any).school_id) {
    throw new Error('No school ID found for user');
  }

  const schoolId = (userData as any).school_id;

  const today = new Date().toISOString().split('T')[0];

  const { data: sessions, error } = await supabase
    .from('scan_sessions')
    .select('*')
    .eq('school_id', schoolId)
    .eq('session_date', today)
    .eq('mode', 'attendance')
    .order('started_at', { ascending: false });

  if (error) {
    throw new Error('Failed to fetch sessions');
  }

  return (sessions || []).map((s: any) => ({
    id: s.id,
    schoolId: s.school_id,
    teacherId: s.teacher_id,
    mode: s.mode,
    grade: s.grade,
    section: s.section,
    subject: s.subject,
    periodNumber: s.period_number,
    location: s.location,
    startedAt: s.started_at,
    endedAt: s.ended_at,
    status: s.status,
    totalScans: s.total_scans || 0,
    uniqueStudents: s.unique_students || 0,
  }));
}

/**
 * Get teacher's schedule for today
 */
export async function getTodaysSchedule(): Promise<any[]> {
  const supabase = await createClient();

  // Get current user (secure method)
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  const userId = user.id;

  // Get school_id from users table
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('school_id')
    .eq('id', userId)
    .single();

  if (userDataError || !userData || !(userData as any).school_id) {
    throw new Error('No school ID found for user');
  }

  const schoolId = (userData as any).school_id;

  // Get teacher info
  const { data: teacher } = await supabase
    .from('users')
    .select('person_id')
    .eq('id', userId)
    .single();

  if (!teacher || !(teacher as any).person_id) {
    throw new Error('Teacher not found');
  }

  // Get today's day of week (0 = Sunday, 6 = Saturday)
  const today = new Date();
  const dayOfWeek = today.getDay();
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = dayNames[dayOfWeek];

  // Get schedule templates for this teacher and day
  const { data: schedule, error } = await supabase
    .from('schedule_templates')
    .select('*')
    .eq('school_id', schoolId)
    .eq('teacher_id', (teacher as any).person_id)
    .eq('day_of_week', dayName)
    .eq('is_active', true)
    .order('period_number');

  if (error) {
    return [];
  }

  return schedule || [];
}
