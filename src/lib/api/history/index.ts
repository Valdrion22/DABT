/**
 * History API
 * Unified interface for all history-related queries
 * Clean, modular, enterprise-grade architecture
 */

import { getAttendanceEvents } from './attendance';
import { getExitEvents } from './exits';
import { getBehaviorEvents } from './behavior';
import type { HistoryEvent, HistoryFilters } from './types';

export * from './types';

/**
 * Get all history events with intelligent aggregation
 */
export async function getHistoryEvents(filters: HistoryFilters): Promise<HistoryEvent[]> {
  try {
    const [attendance, exits, behavior] = await Promise.all([
      getAttendanceEvents(filters),
      getExitEvents(filters),
      getBehaviorEvents(filters)
    ]);

    const events = [...attendance, ...exits, ...behavior];

    const filteredEvents = filters.eventType
      ? events.filter((event) => event.type === filters.eventType)
      : events;

    // Sort by timestamp descending
    filteredEvents.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return filteredEvents;
  } catch (error) {

    console.error('Error fetching history events:', error);
    return [];
  }
}

/**
 * Get attendance detail by ID
 * @deprecated Use getHistoryEvents with filters instead
 */
export async function getAttendanceDetailById(id: string) {
  const { getAttendanceEvents } = await import('./attendance');
  const events = await getAttendanceEvents({ dateRange: 'today' });
  return events.find(e => e.id === id) || null;
}
