'use client';

/**
 * Real-time Behavior Hook
 * Subscribes to behavior_incidents changes for live updates
 */

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useRealtimeBehavior(schoolId: number, initialIncidents: any[] = []) {
  const [incidents, setIncidents] = useState(initialIncidents);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel('behavior_incidents')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'behavior_incidents',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            setIncidents((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setIncidents((prev) =>
              prev.map((incident) =>
                incident.id === payload.new.id ? payload.new : incident
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setIncidents((prev) =>
              prev.filter((incident) => incident.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);

  return incidents;
}
