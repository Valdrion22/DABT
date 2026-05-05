/**
 * History API Client
 * Client-side wrapper for history API routes
 */

import type { HistoryEvent, HistoryFilters, AttendanceDetail } from './types';

/**
 * Fetch history events from API route
 */
export async function getHistoryEventsClient(filters: HistoryFilters): Promise<HistoryEvent[]> {
  try {
    const params = new URLSearchParams();
    
    if (filters.dateRange) params.set('dateRange', filters.dateRange);
    if (filters.eventType) params.set('eventType', filters.eventType);
    if (filters.teacherId) params.set('teacherId', String(filters.teacherId));

    const response = await fetch(`/api/history?${params.toString()}`);
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch history events');
    }

    // Convert timestamp strings back to Date objects
    return result.data.map((event: any) => ({
      ...event,
      timestamp: new Date(String(event.timestamp))
    }));
  } catch (error) {

    console.error('Error fetching history events:', error);
    return [];
  }
}

/**
 * Fetch attendance detail from API route
 */
export async function getAttendanceDetailClient(id: string): Promise<AttendanceDetail | null> {
  try {
    const response = await fetch(`/api/history/${id}`);
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch event detail');
    }

    return result.data;
  } catch (error) {

    console.error('Error fetching attendance detail:', error);
    return null;
  }
}
