/**
 * Exit History Service
 * Handles exit pass history queries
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
      .from('exit_passes')
      .select(`
        *,
        students(name_ar, name_en)
      `)
      .order('exit_time', { ascending: false });

    if (filters.teacherId) {
      query = query.eq('teacher_id', filters.teacherId);
    }

    if (filters.dateRange === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = query.gte('exit_time', `${today}T00:00:00`);
      query = query.lt('exit_time', `${today}T23:59:59`);
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    if (data) {
      for (const exit of data as any[]) {
        const duration = exit.return_time
          ? Math.round((new Date(exit.return_time).getTime() - new Date(exit.exit_time).getTime()) / 60000)
          : null;

        const isOverdue = !exit.return_time && exit.expected_return_time &&
          new Date() > new Date(exit.expected_return_time);

        events.push({
          id: exit.id.toString(),
          type: 'exit',
          timestamp: new Date(exit.exit_time),
          title: exit.students?.name_en || exit.students?.name_ar || 'Unknown Student',
          subtitle: 'Hallway Pass',
          metadata: {
            destination: exit.destination || 'Unknown',
            duration: duration || 0,
            status: isOverdue ? 'overdue' : 'normal',
            expected: exit.expected_duration || 20
          },
          status: isOverdue ? 'alert' : 'completed'
        });
      }
    }
  } catch (error) {
    console.error('Error fetching exit events:', error);
  }

  return events;
}
