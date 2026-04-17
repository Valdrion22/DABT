'use client';

/**
 * Real-time Attendance Hook
 * Subscribes to attendance_logs changes for live updates
 */

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useRealtimeAttendance(schoolId: number, initialLogs: any[] = []) {
  const [logs, setLogs] = useState(initialLogs);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel('attendance_logs')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance_logs',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            setLogs((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setLogs((prev) =>
              prev.map((log) => (log.id === payload.new.id ? payload.new : log))
            );
          } else if (payload.eventType === 'DELETE') {
            setLogs((prev) => prev.filter((log) => log.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);

  return logs;
}
