/**
 * Schedule System - Integration Tests
 * Tests the complete flow from database to UI
 */

import { describe, it, expect } from '@jest/globals';
import {
  timeToMinutes,
  calculateStatus,
  calculateProgress,
  formatTime,
  formatCountdown,
} from '../core/time';
import {
  enrichClass,
  calculateStats,
  findCurrentClass,
  findNextClass,
} from '../core/calculator';
import type { ScheduleClass, DayOfWeek } from '../core/types';

describe('Schedule System - Time Utilities', () => {
  describe('timeToMinutes', () => {
    it('converts time string to minutes correctly', () => {
      expect(timeToMinutes('00:00:00')).toBe(0);
      expect(timeToMinutes('09:30:00')).toBe(570);
      expect(timeToMinutes('12:00:00')).toBe(720);
      expect(timeToMinutes('23:59:00')).toBe(1439);
    });
  });

  describe('calculateStatus', () => {
    it('returns past for non-today dates', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      const status = calculateStatus(timeRange, 600, false);
      expect(status).toBe('past');
    });

    it('returns current when time is within range', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      const currentMinutes = 570; // 9:30
      const status = calculateStatus(timeRange, currentMinutes, true);
      expect(status).toBe('current');
    });

    it('returns upcoming when time is before range', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      const currentMinutes = 480; // 8:00
      const status = calculateStatus(timeRange, currentMinutes, true);
      expect(status).toBe('upcoming');
    });

    it('returns past when time is after range', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      const currentMinutes = 660; // 11:00
      const status = calculateStatus(timeRange, currentMinutes, true);
      expect(status).toBe('past');
    });
  });

  describe('calculateProgress', () => {
    it('returns 0 for non-current classes', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      expect(calculateProgress(timeRange, 600, 'past')).toBe(0);
      expect(calculateProgress(timeRange, 600, 'upcoming')).toBe(0);
    });

    it('calculates progress correctly for current class', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      const currentMinutes = 570; // 9:30 (halfway)
      const progress = calculateProgress(timeRange, currentMinutes, 'current');
      expect(progress).toBe(50);
    });

    it('clamps progress between 0 and 100', () => {
      const timeRange = { start: '09:00:00', end: '10:00:00' };
      expect(calculateProgress(timeRange, 480, 'current')).toBe(0); // Before start
      expect(calculateProgress(timeRange, 660, 'current')).toBe(100); // After end
    });
  });

  describe('formatTime', () => {
    it('formats time to HH:MM', () => {
      expect(formatTime('09:30:00')).toBe('09:30');
      expect(formatTime('14:45:30')).toBe('14:45');
    });
  });

  describe('formatCountdown', () => {
    it('formats countdown in minutes', () => {
      expect(formatCountdown(30, false)).toBe('Starts in 30 min');
      expect(formatCountdown(30, true)).toBe('يبدأ خلال 30 دقيقة');
    });

    it('formats countdown in hours and minutes', () => {
      expect(formatCountdown(90, false)).toBe('Starts in 1h 30m');
      expect(formatCountdown(90, true)).toBe('يبدأ خلال 1س 30د');
    });

    it('returns empty string for 0 minutes', () => {
      expect(formatCountdown(0, false)).toBe('');
      expect(formatCountdown(0, true)).toBe('');
    });
  });
});

describe('Schedule System - Calculator', () => {
  const mockSession = {
    id: 1,
    period: {
      id: 1,
      number: 1,
      name: 'Period 1',
      time: { start: '09:00:00', end: '10:00:00' },
      type: 'regular' as const,
    },
    subject: 'Math',
    grade: '10',
    section: 'A',
    room: 'Room 101',
    teacherId: 'teacher-123',
    dayOfWeek: 1 as DayOfWeek,
    isActive: true,
  };

  describe('enrichClass', () => {
    it('enriches class with current status and progress', () => {
      const cls: ScheduleClass = {
        session: mockSession,
        status: 'upcoming',
        attendance: null,
        progress: 0,
      };

      const enriched = enrichClass(cls, 570, true); // 9:30 AM
      expect(enriched.status).toBe('current');
      expect(enriched.progress).toBe(50);
    });
  });

  describe('calculateStats', () => {
    it('calculates statistics correctly', () => {
      const classes: ScheduleClass[] = [
        {
          session: { ...mockSession, period: { ...mockSession.period, number: 1 } },
          status: 'past',
          attendance: { sessionId: '1', present: 20, absent: 2, late: 1, total: 23, takenAt: new Date() },
          progress: 100,
        },
        {
          session: { ...mockSession, period: { ...mockSession.period, number: 2 } },
          status: 'current',
          attendance: null,
          progress: 50,
        },
        {
          session: { ...mockSession, period: { ...mockSession.period, number: 3 } },
          status: 'upcoming',
          attendance: null,
          progress: 0,
        },
      ];

      const stats = calculateStats(classes);
      expect(stats.total).toBe(3);
      expect(stats.completed).toBe(1);
      expect(stats.current).toBe(1);
      expect(stats.upcoming).toBe(1);
      expect(stats.attendanceTaken).toBe(1);
    });
  });

  describe('findCurrentClass', () => {
    it('finds the current class', () => {
      const classes: ScheduleClass[] = [
        {
          session: mockSession,
          status: 'past',
          attendance: null,
          progress: 100,
        },
        {
          session: mockSession,
          status: 'current',
          attendance: null,
          progress: 50,
        },
        {
          session: mockSession,
          status: 'upcoming',
          attendance: null,
          progress: 0,
        },
      ];

      const current = findCurrentClass(classes);
      expect(current).not.toBeNull();
      expect(current?.status).toBe('current');
    });

    it('returns null when no current class', () => {
      const classes: ScheduleClass[] = [
        {
          session: mockSession,
          status: 'past',
          attendance: null,
          progress: 100,
        },
      ];

      const current = findCurrentClass(classes);
      expect(current).toBeNull();
    });
  });

  describe('findNextClass', () => {
    it('finds the next upcoming class', () => {
      const classes: ScheduleClass[] = [
        {
          session: mockSession,
          status: 'past',
          attendance: null,
          progress: 100,
        },
        {
          session: mockSession,
          status: 'upcoming',
          attendance: null,
          progress: 0,
        },
      ];

      const next = findNextClass(classes);
      expect(next).not.toBeNull();
      expect(next?.status).toBe('upcoming');
    });
  });
});

describe('Schedule System - Data Flow', () => {
  it('simulates complete data flow', () => {
    // 1. Mock database response
    const dbSession = {
      id: 1,
      subject: 'Science',
      grade: '12',
      section: 'A',
      room: 'Lab 1',
      period_id: 3,
      day_of_week: 5,
      teacher_id: 'teacher-123',
      is_active: true,
      schedule_templates: {
        id: 3,
        period_number: 3,
        period_name: 'Period 3',
        start_time: '09:10:00',
        end_time: '09:55:00',
        period_type: 'regular',
      },
    };

    // 2. Transform to domain model
    const session = {
      id: dbSession.id,
      period: {
        id: dbSession.schedule_templates.id,
        number: dbSession.schedule_templates.period_number,
        name: dbSession.schedule_templates.period_name,
        time: {
          start: dbSession.schedule_templates.start_time,
          end: dbSession.schedule_templates.end_time,
        },
        type: 'regular' as const,
      },
      subject: dbSession.subject,
      grade: dbSession.grade,
      section: dbSession.section,
      room: dbSession.room,
      teacherId: dbSession.teacher_id,
      dayOfWeek: dbSession.day_of_week as DayOfWeek,
      isActive: dbSession.is_active,
    };

    // 3. Create schedule class
    const cls: ScheduleClass = {
      session,
      status: 'upcoming',
      attendance: null,
      progress: 0,
    };

    // 4. Enrich with real-time status (simulate 9:30 AM)
    const enriched = enrichClass(cls, 570, true);

    // 5. Verify
    expect(enriched.status).toBe('current');
    expect(enriched.progress).toBeGreaterThan(0);
    expect(enriched.session.subject).toBe('Science');
  });
});
