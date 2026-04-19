/**
 * Attendance Session Management
 * 
 * Handles creating and managing class sessions for attendance tracking
 * @server-only
 */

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

/**
 * Create a new class session or get existing one
 * 
 * @param classData - Class information (grade, section, subject, period)
 * @returns Session ID (UUID)
 */
export async function createOrGetSession(classData: ClassSessionData): Promise<string> {
  const supabase = await createClient();
  const today = classData.date || new Date().toISOString().split('T')[0];

  try {
    // First, check if session already exists for this class today
    const { data: existingSession, error: searchError } = await (supabase as any)
      .from('class_sessions')
      .select('id')
      .eq('grade', classData.grade)
      .eq('section', classData.section)
      .eq('subject', classData.subject)
      .eq('period_number', classData.period)
      .eq('date', today)
      .maybeSingle();

    if (searchError) {
      console.error('Error searching for existing session:', searchError);
    }

    // If session exists, return its ID
    if (existingSession && existingSession.id) {
      console.log('✅ Found existing session:', existingSession.id);
      return existingSession.id as string;
    }

    // Create new session
    console.log('📝 Creating new session for:', classData);
    
    const { data: newSession, error: createError } = await (supabase as any)
      .from('class_sessions')
      .insert([
        {
          grade: classData.grade,
          section: classData.section,
          subject: classData.subject,
          period_number: classData.period,
          date: today,
          teacher_id: classData.teacherId,
          status: 'active',
          created_at: new Date().toISOString()
        }
      ])
      .select('id')
      .single();

    if (createError) {
      console.error('❌ Error creating session:', createError);
      throw new Error(`Failed to create session: ${createError.message}`);
    }

    if (!newSession || !newSession.id) {
      throw new Error('Failed to create session: No ID returned');
    }

    console.log('✅ Created new session:', newSession.id);
    return newSession.id as string;

  } catch (error) {
    console.error('❌ Session creation error:', error);
    throw error;
  }
}

/**
 * Save attendance records for a session
 * 
 * @param sessionId - Class session ID
 * @param studentIds - Array of student IDs who are present
 * @param classData - Class information for creating session if needed
 * @returns Success status
 */
export async function saveAttendance(
  sessionId: string | null,
  studentIds: string[],
  classData?: ClassSessionData
): Promise<{ success: boolean; sessionId: string; message: string }> {
  const supabase = await createClient();

  try {
    // If no session ID provided, create one
    let finalSessionId = sessionId;
    
    if (!finalSessionId && classData) {
      console.log('⚠️ No session ID provided, creating new session...');
      finalSessionId = await createOrGetSession(classData);
    }

    if (!finalSessionId) {
      throw new Error('Cannot save attendance: No session ID and no class data provided');
    }

    // Prepare attendance records
    const attendanceRecords = studentIds.map(studentId => ({
      session_id: finalSessionId as string,
      student_id: studentId,
      status: 'present' as const,
      scanned_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    }));

    console.log(`💾 Saving ${attendanceRecords.length} attendance records...`);

    // Insert attendance records
    const { data, error } = await (supabase as any)
      .from('attendance')
      .insert(attendanceRecords)
      .select();

    if (error) {
      console.error('❌ Error saving attendance:', error);
      throw new Error(`Failed to save attendance: ${error.message}`);
    }

    console.log('✅ Attendance saved successfully:', data?.length, 'records');

    // Update session status
    await (supabase as any)
      .from('class_sessions')
      .update({
        attendance_taken: true,
        present_count: studentIds.length,
        updated_at: new Date().toISOString()
      })
      .eq('id', finalSessionId);

    return {
      success: true,
      sessionId: finalSessionId,
      message: `Successfully saved attendance for ${studentIds.length} students`
    };

  } catch (error) {
    console.error('❌ Save attendance error:', error);
    return {
      success: false,
      sessionId: sessionId || '',
      message: error instanceof Error ? error.message : 'Failed to save attendance'
    };
  }
}

/**
 * Get attendance summary for a session
 * 
 * @param sessionId - Class session ID
 * @returns Attendance summary
 */
export async function getAttendanceSummary(sessionId: string) {
  const supabase = await createClient();

  try {
    const { data, error } = await (supabase as any)
      .from('attendance')
      .select('status, student_id')
      .eq('session_id', sessionId);

    if (error) {
      console.error('Error fetching attendance summary:', error);
      return null;
    }

    const records = (data || []) as Array<{ status: string; student_id: string }>;

    const summary = {
      total: records.length,
      present: records.filter((r) => r.status === 'present').length,
      absent: records.filter((r) => r.status === 'absent').length,
      late: records.filter((r) => r.status === 'late').length
    };

    return summary;

  } catch (error) {
    console.error('Error getting attendance summary:', error);
    return null;
  }
}

/**
 * Check if attendance has been taken for a session
 * 
 * @param sessionId - Class session ID
 * @returns Boolean indicating if attendance taken
 */
export async function isAttendanceTaken(sessionId: string): Promise<boolean> {
  const supabase = await createClient();

  try {
    const { data, error } = await (supabase as any)
      .from('class_sessions')
      .select('attendance_taken')
      .eq('id', sessionId)
      .single();

    if (error) {
      console.error('Error checking attendance status:', error);
      return false;
    }

    return (data as any)?.attendance_taken || false;

  } catch (error) {
    console.error('Error checking attendance:', error);
    return false;
  }
}
