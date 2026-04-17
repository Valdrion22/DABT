/**
 * Schedule System - Data Repository
 * Data access layer with caching and batching
 */

import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import type { ClassSession, AttendanceSnapshot, DayOfWeek } from '../core/types';

/**
 * Fetch class sessions for a teacher on a specific day
 * Uses service client to bypass RLS for joins
 */
export async function fetchClassSessions(
  teacherId: string,
  dayOfWeek: DayOfWeek
): Promise<ClassSession[]> {
  const serviceClient = createServiceClient();
  
  const { data, error } = await serviceClient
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
      is_active,
      schedule_templates (
        id,
        period_number,
        period_name,
        start_time,
        end_time,
        period_type
      )
    `)
    .eq('teacher_id', teacherId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true);

  if (error) {
    console.error('❌ Error fetching class sessions:', error);
    return [];
  }

  if (!data) return [];

  // Transform to domain model
  return data
    .filter((row: any) => row.schedule_templates !== null)
    .map((row: any) => ({
      id: row.id,
      period: {
        id: row.schedule_templates.id,
        number: row.schedule_templates.period_number,
        name: row.schedule_templates.period_name,
        time: {
          start: row.schedule_templates.start_time,
          end: row.schedule_templates.end_time,
        },
        type: row.schedule_templates.period_type || 'regular',
      },
      subject: row.subject,
      grade: row.grade,
      section: row.section,
      room: row.room,
      teacherId: row.teacher_id,
      dayOfWeek: row.day_of_week,
      isActive: row.is_active,
    }));
}

/**
 * Fetch attendance snapshots for a specific date
 * Returns map of session key to attendance data
 */
export async function fetchAttendanceSnapshots(
  teacherId: string,
  date: Date
): Promise<Map<string, AttendanceSnapshot>> {
  const supabase = await createClient();
  const dateStr = date.toISOString().split('T')[0];
  
  const { data, error } = await supabase
    .from('scan_sessions')
    .select('*')
    .eq('teacher_id', teacherId)
    .eq('session_date', dateStr)
    .in('status', ['active', 'completed']);

  if (error) {
    console.error('❌ Error fetching attendance:', error);
    return new Map();
  }

  if (!data) return new Map();

  // Build map with composite key: grade-section-subject-period
  const map = new Map<string, AttendanceSnapshot>();
  
  for (const row of data as any[]) {
    const key = `${row.grade}-${row.section}-${row.subject}-${row.period_number}`;
    map.set(key, {
      sessionId: row.id,
      present: row.present_count || 0,
      absent: row.absent_count || 0,
      late: row.late_count || 0,
      total: row.total_students || 0,
      takenAt: new Date(row.created_at),
    });
  }
  
  return map;
}

/**
 * Create composite key for attendance lookup
 */
export function createAttendanceKey(
  grade: string,
  section: string,
  subject: string,
  periodNumber: number
): string {
  return `${grade}-${section}-${subject}-${periodNumber}`;
}
