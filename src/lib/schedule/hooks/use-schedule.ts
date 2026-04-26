/**
 * Schedule System - React Hooks
 * Client-side hooks for schedule data
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import type { DailySchedule, ScheduleClass } from '../core/types';
import { getCurrentMinutes } from '../core/time';
import { enrichClass, calculateStats, findCurrentClass, findNextClass } from '../core/calculator';

interface ScheduleState {
  schedule: DailySchedule | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for fetching and managing teacher schedule
 * Includes real-time status updates
 */
export function useSchedule(teacherId: string, date?: Date) {
  const [state, setState] = useState<ScheduleState>({
    schedule: null,
    isLoading: true,
    error: null,
  });
  
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  // Fetch schedule
  const fetchSchedule = useCallback(async () => {
    if (!teacherId) {
      setState({ schedule: null, isLoading: false, error: 'No teacher ID' });
      return;
    }
    
    try {
      const dateParam = date ? `&date=${date.toISOString()}` : '';
      const response = await fetch(`/api/teacher/schedule?teacherId=${teacherId}${dateParam}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      setState({
        schedule: {
          date: new Date(String(data.date)),
          dayOfWeek: data.dayOfWeek,
          classes: data.schedule.map((cls: any) => ({
            session: {
              id: cls.id,
              period: {
                id: cls.id,
                number: cls.period_number,
                name: cls.period_name,
                time: {
                  start: cls.start_time,
                  end: cls.end_time,
                },
                type: 'regular',
              },
              subject: cls.subject,
              grade: cls.grade,
              section: cls.section,
              room: cls.room,
              teacherId,
              dayOfWeek: data.dayOfWeek,
              isActive: true,
            },
            status: cls.status,
            attendance: cls.attendance_taken ? {
              sessionId: cls.session_id,
              present: cls.present_count,
              absent: cls.absent_count,
              late: cls.late_count,
              total: cls.total_students,
              takenAt: new Date(),
            } : null,
            progress: 0,
          })),
          stats: data.stats,
        },
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('❌ Error fetching schedule:', error);
      setState({
        schedule: null,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }, [teacherId, date]);
  
  // Initial fetch
  useEffect(() => {
    fetchSchedule();
    
    // Refresh every 5 minutes
    const interval = setInterval(fetchSchedule, 300000);
    return () => clearInterval(interval);
  }, [fetchSchedule]);
  
  // Enrich schedule with real-time status
  const enrichedSchedule = state.schedule ? enrichScheduleRealtime(
    state.schedule,
    currentTime
  ) : null;
  
  return {
    schedule: enrichedSchedule,
    isLoading: state.isLoading,
    error: state.error,
    refresh: fetchSchedule,
    currentClass: enrichedSchedule ? findCurrentClass(enrichedSchedule.classes) : null,
    nextClass: enrichedSchedule ? findNextClass(enrichedSchedule.classes) : null,
  };
}

/**
 * Enrich schedule with real-time status based on current time
 */
function enrichScheduleRealtime(
  schedule: DailySchedule,
  currentTime: Date
): DailySchedule {
  const currentMinutes = getCurrentMinutes();
  const isToday = schedule.date.toDateString() === currentTime.toDateString();
  
  const classes = schedule.classes.map(cls =>
    enrichClass(cls, currentMinutes, isToday)
  );
  
  return {
    ...schedule,
    classes,
    stats: calculateStats(classes),
  };
}
