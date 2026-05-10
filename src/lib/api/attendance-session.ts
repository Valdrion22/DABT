'use server';

import { createClient } from '@/lib/supabase/server';

export interface ClassSessionData {
  grade: string;
  section: string;
  subject: string;
  period: number;
  date?: string;
  teacherId?: string;
}

export interface AttendanceRecord {
  student_id: string;
  status: 'present' | 'absent' | 'late';
  scanned_at?: string;
}

async function resolveSessionInputs(supabase: any, classData: ClassSessionData) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, school_id')
    .eq('auth_user_id', classData.teacherId || user?.id)
    .maybeSingle();

  if (!profile?.school_id) {
    throw new Error('Teacher profile not found');
  }

  const [classResult, sectionResult, periodResult, yearResult] = await Promise.all([
    supabase.from('classes').select('id').eq('school_id', profile.school_id).eq('name', String(classData.grade)).maybeSingle(),
    supabase.from('sections').select('id').eq('school_id', profile.school_id).eq('name', String(classData.section)).maybeSingle(),
    supabase.from('periods').select('id').eq('school_id', profile.school_id).eq('period_number', classData.period).maybeSingle(),
    supabase.from('academic_years').select('id').eq('school_id', profile.school_id).eq('is_current', true).maybeSingle(),
  ]);

  if (!classResult.data?.id || !sectionResult.data?.id || !periodResult.data?.id || !yearResult.data?.id) {
    throw new Error('Class, section, period, or current academic year not found');
  }

  return {
    profileId: profile.id,
    schoolId: profile.school_id,
    classId: classResult.data.id,
    sectionId: sectionResult.data.id,
    periodId: periodResult.data.id,
    academicYearId: yearResult.data.id,
  };
}

export async function createOrGetSession(classData: ClassSessionData): Promise<string> {
  const supabase = await createClient();
  const attendanceDate = classData.date || new Date().toISOString().split('T')[0];
  const resolved = await resolveSessionInputs(supabase, classData);

  const { data, error } = await (supabase as any)
    .from('attendance_sessions')
    .upsert({
      school_id: resolved.schoolId,
      academic_year_id: resolved.academicYearId,
      class_id: resolved.classId,
      section_id: resolved.sectionId,
      period_id: resolved.periodId,
      attendance_date: attendanceDate,
      started_by: resolved.profileId,
      status: 'open',
    }, { onConflict: 'school_id,section_id,period_id,attendance_date' })
    .select('id')
    .single();

  if (error || !data?.id) {
    throw new Error(`Failed to create attendance session: ${error?.message || 'No ID returned'}`);
  }

  return data.id;
}

export async function saveAttendance(
  sessionId: string | null,
  studentIds: string[],
  classData?: ClassSessionData
): Promise<{ success: boolean; sessionId: string; message: string }> {
  const supabase = await createClient();

  try {
    const finalSessionId = sessionId || (classData ? await createOrGetSession(classData) : null);
    if (!finalSessionId) {
      throw new Error('Cannot save attendance without a session');
    }

    const { data: session } = await (supabase as any)
      .from('attendance_sessions')
      .select('school_id, started_by')
      .eq('id', finalSessionId)
      .single();

    const attendanceRecords = studentIds.map((studentId) => ({
      session_id: finalSessionId,
      student_id: studentId,
      school_id: session.school_id,
      status: 'present',
      source: 'scanner',
      marked_by: session.started_by,
      marked_at: new Date().toISOString(),
    }));

    const { error } = await (supabase as any)
      .from('attendance_records')
      .upsert(attendanceRecords, { onConflict: 'session_id,student_id' });

    if (error) throw error;

    await (supabase as any)
      .from('attendance_sessions')
      .update({
        present_count: studentIds.length,
        finalized_by: session.started_by,
        finalized_at: new Date().toISOString(),
        status: 'finalized',
      })
      .eq('id', finalSessionId);

    return {
      success: true,
      sessionId: finalSessionId,
      message: `Successfully saved attendance for ${studentIds.length} students`,
    };
  } catch (error) {
    console.error('Save attendance error:', error);
    return {
      success: false,
      sessionId: sessionId || '',
      message: 'Failed to save attendance',
    };
  }
}

export async function getAttendanceSummary(sessionId: string) {
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('attendance_records')
    .select('status, student_id')
    .eq('session_id', sessionId);

  if (error) {
    console.error('Error fetching attendance summary:', error);
    return null;
  }

  const records = (data || []) as Array<{ status: string; student_id: string }>;
  return {
    total: records.length,
    present: records.filter((r) => r.status === 'present').length,
    absent: records.filter((r) => r.status === 'absent').length,
    late: records.filter((r) => r.status === 'late').length,
  };
}

export async function isAttendanceTaken(sessionId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from('attendance_sessions')
    .select('status')
    .eq('id', sessionId)
    .single();

  if (error) {
    console.error('Error checking attendance status:', error);
    return false;
  }

  return data?.status === 'finalized';
}
