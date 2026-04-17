/**
 * Realtime Hook for Exit Requests
 * Replaces Firebase RTDB subscriptions with Supabase Realtime
 */

'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];

export function useRealtimeExits(schoolId: number) {
  const [exits, setExits] = useState<ExitRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    // Initial fetch
    const fetchExits = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('exit_requests')
          .select('*')
          .eq('school_id', schoolId)
          .eq('status', 'pending')
          .order('request_time', { ascending: false });

        if (fetchError) throw fetchError;

        setExits(data || []);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch exits:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch exits');
        setLoading(false);
      }
    };

    fetchExits();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('exit_requests_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setExits((prev) => [payload.new as ExitRequest, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setExits((prev) =>
              prev.map((exit) =>
                exit.id === (payload.new as ExitRequest).id
                  ? (payload.new as ExitRequest)
                  : exit
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setExits((prev) =>
              prev.filter((exit) => exit.id !== (payload.old as ExitRequest).id)
            );
          }
        }
      )
      .subscribe();

    // Cleanup
    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);

  return { exits, loading, error };
}
