/**
 * Notification Event System
 *
 * Centralized event bus for triggering parent/guardian notifications.
 * Events are queued and dispatched through the configured channel
 * (WhatsApp Cloud API, SMS, or future mobile app push).
 *
 * Current implementation: logs events for manual "Send SMS" workflow.
 * Future: automated dispatch via backend webhooks.
 */

import { logger } from './logger';

// =====================================================
// EVENT TYPES
// =====================================================

export type NotificationEventType =
  | 'attendance.absent'
  | 'attendance.late'
  | 'exit.requested'
  | 'exit.overdue'
  | 'exit.returned'
  | 'behavior.violation'
  | 'behavior.resolved';

export interface NotificationEvent {
  type: NotificationEventType;
  studentId: number;
  schoolId: number;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface NotificationResult {
  queued: boolean;
  eventId: string;
}

// =====================================================
// EVENT HANDLERS REGISTRY
// =====================================================

type NotificationHandler = (event: NotificationEvent) => void;

const handlers = new Map<NotificationEventType, NotificationHandler[]>();

export function onNotification(type: NotificationEventType, handler: NotificationHandler): () => void {
  const existing = handlers.get(type) || [];
  handlers.set(type, [...existing, handler]);

  // Return unsubscribe function
  return () => {
    const current = handlers.get(type) || [];
    handlers.set(type, current.filter(h => h !== handler));
  };
}

// =====================================================
// TRIGGER NOTIFICATION
// =====================================================

export function triggerNotification(event: Omit<NotificationEvent, 'timestamp'>): NotificationResult {
  const fullEvent: NotificationEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };

  const eventId = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  logger.info('notifications', `Event triggered: ${event.type}`, {
    eventId,
    studentId: event.studentId,
    schoolId: event.schoolId,
  });

  // Dispatch to registered handlers
  const typeHandlers = handlers.get(event.type) || [];
  for (const handler of typeHandlers) {
    try {
      handler(fullEvent);
    } catch (err) {
      logger.error('notifications', `Handler failed for ${event.type}`, {
        eventId,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  return { queued: true, eventId };
}

// =====================================================
// CONVENIENCE HELPERS
// =====================================================

export function notifyAbsent(studentId: number, schoolId: number): NotificationResult {
  return triggerNotification({
    type: 'attendance.absent',
    studentId,
    schoolId,
    payload: { date: new Date().toISOString().split('T')[0] },
  });
}

export function notifyExitOverdue(
  studentId: number,
  schoolId: number,
  exitRequestId: string,
  expectedReturn: string
): NotificationResult {
  return triggerNotification({
    type: 'exit.overdue',
    studentId,
    schoolId,
    payload: { exitRequestId, expectedReturn },
  });
}

export function notifyBehaviorViolation(
  studentId: number,
  schoolId: number,
  incidentId: string,
  severity: string
): NotificationResult {
  return triggerNotification({
    type: 'behavior.violation',
    studentId,
    schoolId,
    payload: { incidentId, severity },
  });
}
