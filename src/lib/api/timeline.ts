/**
 * Student Timeline API
 * Unified event stream for all student activities
 */

'use server';

import { createClient } from '@/lib/supabase/server';

export interface TimelineEvent {
  id: string;
  student_id: number;
  school_id: string;
  event_type: 'attendance' | 'exit' | 'behavior' | 'admin_referral' | 'health_card' | 'exit_card' | 'late_return' | 'scan';
  event_subtype: string | null;
  event_timestamp: string;
  title: string;
  title_ar: string | null;
  description: string | null;
  description_ar: string | null;
  related_entity_type: string | null;
  related_entity_id: string | null;
  actor_id: string | null;
  actor_name: string | null;
  metadata: Record<string, any>;
  status: 'completed' | 'pending' | 'alert' | 'resolved';
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
}

export interface TimelineOptions {
  limit?: number;
  offset?: number;
  eventTypes?: string[];
  startDate?: Date;
  endDate?: Date;
  status?: string[];
  severity?: string[];
}

export interface TimelineResult {
  events: TimelineEvent[];
  total: number;
  hasMore: boolean;
}

/**
 * Get student timeline with pagination and filters
 */
export async function getStudentTimeline(
  studentId: number,
  options: TimelineOptions = {}
): Promise<TimelineResult> {
  const supabase = await createClient();
  
  const {
    limit = 50,
    offset = 0,
    eventTypes,
    startDate,
    endDate,
    status,
    severity
  } = options;
  
  // Build query
  let query = supabase
    .from('student_events')
    .select('*', { count: 'exact' })
    .eq('student_id', studentId)
    .order('event_timestamp', { ascending: false });
  
  // Apply filters
  if (eventTypes && eventTypes.length > 0) {
    query = query.in('event_type', eventTypes);
  }
  
  if (startDate) {
    query = query.gte('event_timestamp', startDate.toISOString());
  }
  
  if (endDate) {
    query = query.lte('event_timestamp', endDate.toISOString());
  }
  
  if (status && status.length > 0) {
    query = query.in('status', status);
  }
  
  if (severity && severity.length > 0) {
    query = query.in('severity', severity);
  }
  
  // Apply pagination
  query = query.range(offset, offset + limit - 1);
  
  const { data, error, count } = await query;
  
  if (error) {
    console.error('Error fetching timeline:', error);
    throw new Error('Failed to fetch timeline');
  }
  
  return {
    events: (data || []) as TimelineEvent[],
    total: count || 0,
    hasMore: (count || 0) > offset + limit
  };
}

/**
 * Get event counts by type for a student
 */
export async function getStudentEventCounts(
  studentId: number,
  startDate?: Date,
  endDate?: Date
): Promise<Record<string, number>> {
  const supabase = await createClient();
  
  let query = supabase
    .from('student_events')
    .select('event_type')
    .eq('student_id', studentId);
  
  if (startDate) {
    query = query.gte('event_timestamp', startDate.toISOString());
  }
  
  if (endDate) {
    query = query.lte('event_timestamp', endDate.toISOString());
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching event counts:', error);
    return {};
  }
  
  // Count by type
  const counts: Record<string, number> = {};
  data?.forEach((event: any) => {
    counts[event.event_type] = (counts[event.event_type] || 0) + 1;
  });
  
  return counts;
}

/**
 * Get recent alerts for a student
 */
export async function getStudentAlerts(
  studentId: number,
  limit: number = 10
): Promise<TimelineEvent[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('student_events')
    .select('*')
    .eq('student_id', studentId)
    .eq('status', 'alert')
    .order('event_timestamp', { ascending: false })
    .limit(limit);
  
  if (error) {
    console.error('Error fetching alerts:', error);
    return [];
  }
  
  return (data || []) as TimelineEvent[];
}

/**
 * Mark event as resolved
 */
export async function resolveTimelineEvent(
  eventId: string,
  resolvedBy: string
): Promise<boolean> {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from('student_events')
    .update({
      status: 'resolved',
      updated_at: new Date().toISOString(),
      metadata: {
        resolved_by: resolvedBy,
        resolved_at: new Date().toISOString()
      }
    })
    .eq('id', eventId);
  
  if (error) {
    console.error('Error resolving event:', error);
    return false;
  }
  
  return true;
}

/**
 * Get timeline summary for dashboard
 */
export async function getTimelineSummary(
  studentId: number,
  days: number = 30
): Promise<{
  totalEvents: number;
  alertCount: number;
  recentActivity: TimelineEvent[];
  eventsByType: Record<string, number>;
}> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const [timeline, counts, alerts] = await Promise.all([
    getStudentTimeline(studentId, { limit: 5, startDate }),
    getStudentEventCounts(studentId, startDate),
    getStudentAlerts(studentId, 5)
  ]);
  
  return {
    totalEvents: timeline.total,
    alertCount: alerts.length,
    recentActivity: timeline.events,
    eventsByType: counts
  };
}
