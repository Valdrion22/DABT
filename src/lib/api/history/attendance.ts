/**
 * Attendance History Service
 * Queries scan_sessions + scan_events for real attendance data
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { HistoryEvent, HistoryFilters } from './types';

export async function getAttendanceEvents(filters: HistoryFilters): Promise<HistoryEvent[]> {
  const supabase = await createClient();
  const events: HistoryEvent[] = [];

  try {
    let query = supabase
      .from('attendance_sessions')
      .select(`
        id,
        school_id,
        teacher_id,
        class_id,
        mode,
        started_at,
        ended_at,
        total_scans,
        unique_students,
        location,
        created_at
      `)
      .eq('mode', 'attendance')
      .order('started_at', { ascending: false });

    if (filters.schoolId) {
      query = query.eq('school_id', String(filters.schoolId));
    }

    if (filters.teacherId) {
      query = query.eq('started_by', String(filters.teacherId));
    }

    if (filters.dateRange === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = query.gte('started_at', `${today}T00:00:00`);
    } else if (filters.dateRange === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query = query.gte('started_at', weekAgo.toISOString());
    } else if (filters.dateRange === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      query = query.gte('started_at', monthAgo.toISOString());
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    if (data) {
      for (const session of data as any[]) {
        const duration = session.ended_at
          ? Math.round((new Date(String(session.ended_at)).getTime() - new Date(String(session.started_at)).getTime()) / 60000)
          : 0;

        events.push({
          id: session.id,
          type: 'attendance',
          timestamp: new Date(String(session.started_at)),
          title: `Attendance Session`,
          subtitle: session.location || 'Classroom',
          metadata: {
            totalScans: session.total_scans || 0,
            uniqueStudents: session.unique_students || 0,
            duration,
            method: 'NFC Scan',
          },
          status: session.ended_at ? 'completed' : 'pending',
        });
      }
    }
  } catch (error) {

    console.error('Error fetching attendance events:', error);
  }

  return events;
}
