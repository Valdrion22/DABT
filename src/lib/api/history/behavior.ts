/**
 * Behavior History Service
 * Handles behavior incident history queries
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { HistoryEvent, HistoryFilters } from './types';

export async function getBehaviorEvents(filters: HistoryFilters): Promise<HistoryEvent[]> {
  const supabase = await createClient();
  const events: HistoryEvent[] = [];

  try {
    let query = supabase
      .from('behavior_incidents')
      .select(`
        *,
        students(name_ar, name_en),
        classes(name)
      `)
      .order('incident_date', { ascending: false });

    if (filters.teacherId) {
      query = query.eq('teacher_id', filters.teacherId);
    }

    if (filters.dateRange === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = query.eq('incident_date', today);
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    if (data) {
      for (const incident of data as any[]) {
        events.push({
          id: incident.id.toString(),
          type: 'behavior',
          timestamp: new Date(incident.created_at),
          title: 'Behavior Incident',
          subtitle: incident.classes?.name || 'Unknown Location',
          metadata: {
            student: incident.students?.name_en || incident.students?.name_ar || 'Unknown',
            violation: incident.violation_type || 'Unknown',
            level: incident.severity_level || 'teacher'
          },
          status: incident.admin_decision ? 'resolved' : 'pending'
        });
      }
    }
  } catch (error) {
    console.error('Error fetching behavior events:', error);
  }

  return events;
}
