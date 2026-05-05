/**
 * Exit History Service
 * Queries exit_requests for real exit data
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { HistoryEvent, HistoryFilters } from './types';

export async function getExitEvents(filters: HistoryFilters): Promise<HistoryEvent[]> {
  const supabase = await createClient();
  const events: HistoryEvent[] = [];

  try {
    let query = supabase
      .from('exit_requests')
      .select(`
        *,
        students(full_name_ar, full_name_en)
      `)
      .order('requested_at', { ascending: false });

    if (filters.schoolId) {
      query = query.eq('school_id', String(filters.schoolId));
    }

    if (filters.teacherId) {
      query = query.eq('requested_by', String(filters.teacherId));
    }

    if (filters.dateRange === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = query.gte('requested_at', `${today}T00:00:00`);
    } else if (filters.dateRange === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query = query.gte('requested_at', weekAgo.toISOString());
    } else if (filters.dateRange === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      query = query.gte('requested_at', monthAgo.toISOString());
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    if (data) {
      for (const exit of data as any[]) {
        const studentName = exit.students?.full_name_en || exit.students?.full_name_ar || 'Unknown Student';
        const isOverdue = exit.status === 'overdue' ||
          (exit.status === 'approved' && exit.expected_return_at && new Date() > new Date(String(exit.expected_return_at)));

        const duration = exit.duration_minutes || exit.expected_duration_minutes || 0;
        events.push({
          id: exit.id,
          type: 'exit',
          timestamp: new Date(String(exit.requested_at)),
          title: studentName,
          subtitle: exit.destination_id || 'Exit Pass',
          metadata: {
            destination: exit.destination_id || 'Unknown',
            duration,
            status: exit.status,
            isOverdue,
            notes: exit.notes,
          },
          status: isOverdue ? 'alert' : exit.status === 'returned' ? 'completed' : 'pending',
        });
      }
    }
  } catch (error) {

    console.error('Error fetching exit events:', error);
  }

  return events;
}
