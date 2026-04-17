/**
 * History API
 * Unified interface for all history-related queries
 * Clean, modular, enterprise-grade architecture
 */

import { getAttendanceEvents, getAttendanceDetail } from './attendance';
import { getExitEvents } from './exits';
import { getBehaviorEvents } from './behavior';
import type { HistoryEvent, HistoryFilters, AttendanceDetail } from './types';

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
    
    // Sort by timestamp descending
    events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return events;
  } catch (error) {
    console.error('Error fetching history events:', error);
    return [];
  }
}

/**
 * Get detailed attendance information
 */
export async function getAttendanceDetailById(id: string): Promise<AttendanceDetail | null> {
  return getAttendanceDetail(id);
}

/**
 * Get session detail (alias for attendance detail)
 */
export async function getSessionDetail(id: string): Promise<AttendanceDetail | null> {
  return getAttendanceDetail(id);
}
