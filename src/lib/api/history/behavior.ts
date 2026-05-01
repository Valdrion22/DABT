/**
 * Behavior History Service
 * Queries behavior_incidents for real incident data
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
        id,
        school_id,
        student_id,
        teacher_id,
        type,
        violation_type,
        violation_category,
        custom_violation,
        details,
        severity_level,
        status,
        resolution_status,
        incident_time,
        created_at,
        students!inner(full_name_ar, full_name_en, grade, section)
      `)
      .order('created_at', { ascending: false });

    if (filters.schoolId) {
      query = query.eq('school_id', String(filters.schoolId));
    }

    if (filters.teacherId) {
      query = query.eq('created_by', String(filters.teacherId));
    }

    if (filters.dateRange === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = query.gte('created_at', `${today}T00:00:00`);
    } else if (filters.dateRange === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query = query.gte('created_at', weekAgo.toISOString());
    } else if (filters.dateRange === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      query = query.gte('created_at', monthAgo.toISOString());
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    if (data) {
      for (const incident of data as any[]) {
        const studentName = incident.students?.full_name_en || incident.students?.full_name_ar || 'Unknown';
        const grade = incident.students?.grade;
        const section = incident.students?.section;
        const classInfo = grade && section ? `Grade ${grade}${section}` : '';

        const severityLabel = incident.severity_level === 'level_1' ? 'Level 1' :
                              incident.severity_level === 'level_2' ? 'Level 2' :
                              incident.severity_level === 'level_3' ? 'Level 3' : 'Unknown';

        events.push({
          id: incident.id,
          type: 'behavior',
          timestamp: new Date(incident.incident_time || incident.created_at),
          title: incident.type === 'positive' ? 'Positive Behavior' : 'Behavior Incident',
          subtitle: classInfo,
          metadata: {
            student: studentName,
            violation: incident.custom_violation || incident.violation_type,
            category: incident.violation_category,
            severity: severityLabel,
            severityLevel: incident.severity_level,
            incidentType: incident.type,
            details: incident.details,
            resolutionStatus: incident.resolution_status,
          },
          status: incident.resolution_status === 'resolved' ? 'resolved' : 'pending',
        });
      }
    }
  } catch (error) {
    console.error('Error fetching behavior events:', error);
  }

  return events;
}
