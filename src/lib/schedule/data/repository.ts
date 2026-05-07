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
 * OPTIMIZED: Added school_id filter, reduced select fields, optimized order
 */
export async function fetchClassSessions(
  teacherId: string,
  dayOfWeek: DayOfWeek,
  schoolId?: string
): Promise<ClassSession[]> {
  const startTime = performance.now();
  const serviceClient = createServiceClient();
  
  console.log('📚 Fetching class sessions:', { teacherId, dayOfWeek, schoolId });
  
  // Build query with school_id if provided (critical for index usage)
  let query = serviceClient
    .from('class_sessions')
    .select(`
      id,
      subject,
      grade,
      section,
      room,
      period_id,
      schedule_templates!inner (
        period_number,
        period_name,
        start_time,
        end_time,
        period_type
      )
    `)
    .eq('started_by', teacherId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)
    .order('period_id', { ascending: true });
  
  // Add school_id filter if provided (enables better index usage)
  if (schoolId) {
    query = query.eq('school_id', schoolId);
  }
  
  const { data, error } = await query;

  const queryTime = performance.now() - startTime;

  if (error) {
    console.error('❌ Error fetching class sessions:', error);
    return [];
  }

  console.log(`✅ Found ${data?.length || 0} class sessions in ${queryTime.toFixed(2)}ms`);

  if (!data || data.length === 0) {
    console.warn('⚠️ No class sessions found for teacher:', teacherId, 'on day:', dayOfWeek);
    return [];
  }

  // Transform to domain model (no filter needed with !inner)
  const transformStart = performance.now();
  const result = data.map((row: any) => ({
    id: row.id,
    period: {
      id: row.period_id,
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
    teacherId: teacherId,
    dayOfWeek: dayOfWeek,
    isActive: true,
  }));
  const transformTime = performance.now() - transformStart;
  
  return result;
}

/**
 * Fetch student counts per class (grade-section)
 * Returns map of grade-section to student count
 * OPTIMIZED: Use count aggregation instead of fetching all rows
 */
export async function fetchStudentCounts(
  schoolId: string
): Promise<Map<string, number>> {
  const supabase = createServiceClient() as any;
  
  // Use RPC or aggregation if available, otherwise fall back to client-side count
  // For now, fetch minimal data (just grade/section, no other fields)
  const { data, error } = await supabase
    .from('students')
    .select('grade, section', { count: 'exact', head: false })
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .eq('is_deleted', false);
  
  if (error) {
    console.error('❌ Error fetching student counts:', error);
    return new Map();
  }
  
  if (!data || data.length === 0) return new Map();
  
  // Count students per grade-section (client-side aggregation)
  const countMap = new Map<string, number>();
  for (const student of data as any[]) {
    const key = `${student.grade}-${student.section}`;
    countMap.set(key, (countMap.get(key) || 0) + 1);
  }
  
  return countMap;
}

/**
 * Fetch attendance snapshots for a specific date
 * Returns map of session key to attendance data
 * OPTIMIZED: Added school_id and mode filters for better index usage
 */
export async function fetchAttendanceSnapshots(
  teacherId: string,
  date: Date,
  schoolId?: string
): Promise<Map<string, AttendanceSnapshot>> {
  const startTime = performance.now();
  const supabase = createServiceClient();
  const dateStr = date.toISOString().split('T')[0];
  
  console.log('📊 Fetching attendance snapshots:', { teacherId, dateStr, schoolId });
  
  // Build query with school_id if provided
  let query = supabase
    .from('attendance_sessions')
    .select('id,grade,section,subject,period_number,unique_students,present_count,absent_count,late_count,total_students,created_at')
    .eq('attendance_date', dateStr)
    .eq('mode', 'attendance')
    .eq('status', 'completed');
  
  // Add filters
  if (schoolId) {
    query = query.eq('school_id', schoolId);
  }
  if (teacherId) {
    query = query.eq('started_by', teacherId);
  }
  
  const { data, error } = await query;

  const queryTime = performance.now() - startTime;

  if (error) {
    console.error('❌ Error fetching attendance:', error);
    return new Map();
  }

  console.log(`✅ Found ${data?.length || 0} attendance sessions in ${queryTime.toFixed(2)}ms`);

  if (!data || data.length === 0) {
    console.log('⚠️ No attendance data found for date:', dateStr);
    return new Map();
  }

  // Build map with composite key: grade-section-subject-period
  const map = new Map<string, AttendanceSnapshot>();
  
  for (const row of data as any[]) {
    const key = `${row.grade}-${row.section}-${row.subject}-${row.period_number}`;
    const present = row.present_count || row.unique_students || 0;
    const absent = row.absent_count || 0;
    const late = row.late_count || 0;
    const total = row.total_students || (present + absent + late);
    
    console.log(`  Attendance for ${key}:`, { present, absent, late, total });
    
    map.set(key, {
      sessionId: row.id,
      present,
      absent,
      late,
      total,
      takenAt: new Date(String(row.created_at)),
    });
  }
  
  console.log(`✅ Built attendance map with ${map.size} entries`);
  
  return map;
}
