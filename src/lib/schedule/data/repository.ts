/**
 * Schedule System - Data Repository
 * Data access layer with caching and batching
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import type { ClassSession, AttendanceSnapshot, DayOfWeek } from '../core/types';

/**
 * Fetch class sessions for a teacher on a specific day
 * Uses service client to bypass RLS for joins
 * OPTIMIZED: Reduced select fields, added order by for index usage
 */
export async function fetchClassSessions(
  teacherId: string,
  dayOfWeek: DayOfWeek
): Promise<ClassSession[]> {
  const startTime = performance.now();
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
      schedule_templates!inner (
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
    .eq('is_active', true)
    .order('period_id', { ascending: true });

  const queryTime = performance.now() - startTime;
  console.log(`[PERF] fetchClassSessions query: ${queryTime.toFixed(2)}ms (rows: ${data?.length || 0})`);

  if (error) {
    console.error('❌ Error fetching class sessions:', error);
    return [];
  }

  if (!data || data.length === 0) return [];

  // Transform to domain model (no filter needed with !inner)
  const transformStart = performance.now();
  const result = data.map((row: any) => ({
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
    isActive: true,
  }));
  const transformTime = performance.now() - transformStart;
  console.log(`[PERF] fetchClassSessions transform: ${transformTime.toFixed(2)}ms`);
  
  return result;
}

/**
 * Fetch attendance snapshots for a specific date
 * Returns map of session key to attendance data
 * OPTIMIZED: Select only needed fields, use composite index, use service client
 */
export async function fetchAttendanceSnapshots(
  teacherId: string,
  date: Date
): Promise<Map<string, AttendanceSnapshot>> {
  const startTime = performance.now();
  const supabase = createServiceClient();
  const dateStr = date.toISOString().split('T')[0];
  
  const { data, error } = await supabase
    .from('scan_sessions')
    .select('id,grade,section,subject,period_number,present_count,absent_count,late_count,total_students,created_at')
    .eq('teacher_id', teacherId)
    .eq('session_date', dateStr)
    .in('status', ['active', 'completed']);

  const queryTime = performance.now() - startTime;
  console.log(`[PERF] fetchAttendanceSnapshots query: ${queryTime.toFixed(2)}ms (rows: ${data?.length || 0})`);

  if (error) {
    console.error('❌ Error fetching attendance:', error);
    return new Map();
  }

  if (!data || data.length === 0) return new Map();

  // Build map with composite key: grade-section-subject-period
  const mapStart = performance.now();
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
  const mapTime = performance.now() - mapStart;
  console.log(`[PERF] fetchAttendanceSnapshots map build: ${mapTime.toFixed(2)}ms`);
  
  return map;
}
