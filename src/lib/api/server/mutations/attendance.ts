'use server';

/**
 * Server Actions for Attendance
 * Replaces NestJS attendance service methods
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// Validation schemas
const AttendanceScanSchema = z.object({
  person_id: z.number().int().positive(),
  school_id: z.string().uuid(),
  timestamp: z.string().datetime().optional(),
  scanner_location: z.string().min(1),
  card_type: z.enum(['standard', 'pulse']).optional(),
});

export async function submitAttendanceBulk(scans: unknown[]) {
  try {
    const supabase: any = await createClient();

    // Verify authentication
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', success: false };
    }

    // Get teacher info from users table
    const { data: teacher } = await supabase
      .from('profiles')
      .select('id, school_id, person_id')
      .eq('auth_user_id', session.user.id)
      .eq('active_role', 'teacher')
      .single();

    if (!teacher) {
      return { error: 'Teacher not found', success: false };
    }

    // Validate scans
    const validatedScans = z.array(AttendanceScanSchema).parse(scans);

    // Verify all scans are for teacher's school
    const invalidScans = validatedScans.filter(
      (scan) => scan.school_id !== teacher.school_id
    );

    if (invalidScans.length > 0) {
      return {
        error: 'Cannot submit scans for other schools',
        success: false,
      };
    }

    // Add scanned_by, timestamp, and school_id
    const scansWithMetadata = validatedScans.map((scan) => ({
      ...scan,
      scanned_by: teacher.person_id,
      timestamp: scan.timestamp || new Date().toISOString(),
      school_id: teacher.school_id,
    }));

    const personIds = [...new Set(validatedScans.map((s) => s.person_id))];
    const { data: matchedStudents } = await supabase
      .from('students')
      .select('id, person_id')
      .in('person_id', personIds)
      .eq('school_id', teacher.school_id);
    const studentByPersonId = new Map((matchedStudents || []).map((s: any) => [s.person_id, s.id]));

    // Record scans as student timeline events; period attendance is stored through attendance_records.
    const { data, error } = await supabase
      .from('student_events')
      .insert(scansWithMetadata
        .map((scan: any) => ({
          school_id: scan.school_id,
          student_id: studentByPersonId.get(scan.person_id),
          event_type: 'attendance_scan',
          title: 'Attendance scan',
          description: scan.scanner_location,
          actor_id: teacher.id,
          event_timestamp: scan.timestamp,
          status: 'open',
        }))
        .filter((event: any) => event.student_id))
      .select();

    if (error) {
      console.error('Database error:', error);
      return { error: 'Failed to save attendance', success: false };
    }

    // Revalidate attendance pages
    revalidatePath('/dashboard/attendance');
    revalidatePath('/dashboard/absences');
    revalidatePath('/dashboard/absences/daily');
    revalidatePath('/dashboard/absences/first-period');
    revalidatePath('/dashboard/absences/students');
    revalidatePath('/dashboard/absences/classes');
    revalidatePath('/dashboard/absences/audit');
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/attendance');
    revalidatePath('/dashboard/student-affairs');
    revalidatePath('/dashboard');

    return {
      success: true,
      processed: data.length,
    };
  } catch (error) {

    console.error('Attendance submission error:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}

export async function getStudentAttendanceHistory(
  studentId: number,
  days: number = 30
) {
  try {
    const supabase: any = await createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return { error: 'Unauthorized', data: null };
    }

    // Get teacher's school from users table
    const { data: teacher } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('id', session.user.id)
      .eq('active_role', 'teacher')
      .single();

    if (!teacher) {
      return { error: 'Teacher not found', data: null };
    }

    // Get student to verify school
    const { data: student } = await supabase
      .from('students')
      .select('school_id, person_id')
      .eq('id', studentId)
      .single();

    if (!student || student.school_id !== teacher.school_id) {
      return { error: 'Student not found', data: null };
    }

    // Get attendance history
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('student_events')
      .select('*')
      .eq('student_id', studentId)
      .eq('school_id', teacher.school_id)
      .eq('event_type', 'attendance_scan')
      .gte('event_timestamp', startDate.toISOString())
      .order('event_timestamp', { ascending: false });

    if (error) {
      return { error: error.message, data: null };
    }

    return { data, error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      data: null,
    };
  }
}
