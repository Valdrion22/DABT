/**
 * Schedule System - Data Repository
 * Data access layer backed by the current Supabase schema.
 * @server-only
 */

'use server';

import { createServiceClient } from '@/lib/supabase/service';
import type { ClassSession, AttendanceSnapshot, DayOfWeek } from '../core/types';

export async function fetchClassSessions(
  teacherId: string,
  dayOfWeek: DayOfWeek,
  schoolId?: string
): Promise<ClassSession[]> {
  const supabase = createServiceClient();

  let query = supabase
    .from('teacher_schedules')
    .select(`
      id,
      period_id,
      day_of_week,
      periods!inner (
        period_number,
        name,
        starts_at,
        ends_at,
        day_templates!inner (day_of_week)
      ),
      classes!inner (
        name,
        grades!inner (name)
      ),
      sections!inner (name)
    `)
    .eq('teacher_profile_id', teacherId)
    .eq('is_active', true)
    .order('period_id', { ascending: true });

  if (schoolId) {
    query = query.eq('school_id', schoolId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching teacher schedules:', error);
    return [];
  }

  return (data || [])
    .filter((row: any) => {
      if (row.day_of_week !== null && row.day_of_week !== undefined) {
        return row.day_of_week === dayOfWeek;
      }
      const templateDay = row.periods?.day_templates?.day_of_week;
      return templateDay === null || templateDay === undefined || templateDay === dayOfWeek;
    })
    .map((row: any) => ({
      id: row.id as any,
      period: {
        id: row.period_id as any,
        number: row.periods.period_number,
        name: row.periods.name,
        time: {
          start: row.periods.starts_at,
          end: row.periods.ends_at,
        },
        type: 'regular',
      },
      subject: row.classes?.grades?.name || row.classes?.name || '',
      grade: row.classes?.name || '',
      section: row.sections?.name || '',
      room: null,
      teacherId,
      dayOfWeek,
      isActive: true,
    }));
}

export async function fetchStudentCounts(
  schoolId: string
): Promise<Map<string, number>> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('students')
    .select('classes(name), sections(name)')
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .eq('is_deleted', false);

  if (error) {
    console.error('Error fetching student counts:', error);
    return new Map();
  }

  const countMap = new Map<string, number>();
  for (const student of (data || []) as any[]) {
    const key = `${student.classes?.name || ''}-${student.sections?.name || ''}`;
    countMap.set(key, (countMap.get(key) || 0) + 1);
  }

  return countMap;
}

export async function fetchAttendanceSnapshots(
  teacherId: string,
  date: Date,
  schoolId?: string
): Promise<Map<string, AttendanceSnapshot>> {
  const supabase = createServiceClient();
  const dateStr = date.toISOString().split('T')[0];

  let query = supabase
    .from('attendance_sessions')
    .select(`
      id,
      class_id,
      section_id,
      period_id,
      present_count,
      expected_count,
      created_at,
      classes(name, grades(name)),
      sections(name),
      periods(period_number)
    `)
    .eq('attendance_date', dateStr)
    .eq('status', 'finalized');

  if (schoolId) {
    query = query.eq('school_id', schoolId);
  }
  if (teacherId) {
    query = query.eq('started_by', teacherId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching attendance:', error);
    return new Map();
  }

  const map = new Map<string, AttendanceSnapshot>();
  for (const row of (data || []) as any[]) {
    const grade = row.classes?.name || '';
    const section = row.sections?.name || '';
    const subject = row.classes?.grades?.name || row.classes?.name || '';
    const periodNumber = row.periods?.period_number || 0;
    const key = `${grade}-${section}-${subject}-${periodNumber}`;
    const present = row.present_count || 0;
    const total = row.expected_count || present;

    map.set(key, {
      sessionId: row.id,
      present,
      absent: Math.max(0, total - present),
      late: 0,
      total,
      takenAt: new Date(String(row.created_at)),
    });
  }

  return map;
}
