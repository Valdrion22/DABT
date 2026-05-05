/**
 * Supabase Realtime Subscriptions
 * Replace polling with efficient realtime updates
 * 
 * Benefits:
 * - 1 connection vs thousands of requests
 * - Instant updates (no 30-60 second delay)
 * - 99%+ reduction in database load
 */

import { createClient } from '@/lib/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

export type TableName = 
  | 'behavior_incidents'
  | 'exit_requests'
  | 'scan_sessions'
  | 'students'
  | 'teachers'
  | 'alert_log';

export type ChangeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*';

interface SubscriptionOptions {
  table: TableName;
  event?: ChangeEvent;
  filter?: string;
  onInsert?: (payload: any) => void;
  onUpdate?: (payload: any) => void;
  onDelete?: (payload: any) => void;
  onChange?: (payload: any) => void;
}

/**
 * Subscribe to table changes with automatic cleanup
 */
export function subscribeToTable(options: SubscriptionOptions): () => void {
  const supabase = createClient();
  const {
    table,
    event = '*',
    filter,
    onInsert,
    onUpdate,
    onDelete,
    onChange,
  } = options;

  // Use stable channel name (no timestamp) to prevent duplicate subscriptions
  const channelName = `${table}-${filter || 'all'}`;
  
  let channel: RealtimeChannel = supabase.channel(channelName);

  // Build the subscription
  const config: any = {
    event,
    schema: 'public',
    table,
  };

  if (filter) {
    config.filter = filter;
  }

  channel = channel.on(
    'postgres_changes',
    config,
    (payload) => {
      // Call specific handlers
      if (payload.eventType === 'INSERT' && onInsert) {
        onInsert(payload);
      } else if (payload.eventType === 'UPDATE' && onUpdate) {
        onUpdate(payload);
      } else if (payload.eventType === 'DELETE' && onDelete) {
        onDelete(payload);
      }

      // Call generic handler
      if (onChange) {
        onChange(payload);
      }
    }
  );

  // Subscribe
  channel.subscribe((status, err) => {
    if (status === 'SUBSCRIBED') {
      console.log(`[Realtime] Subscribed to ${table}`, filter || 'all');
    } else if (status === 'CHANNEL_ERROR') {
      console.error(`[Realtime] Error subscribing to ${table}`, {
        channel: channelName,
        filter: filter || null,
        config,
        error: err?.message || null,
        hint: 'Verify supabase_realtime publication includes this table and authenticated users have SELECT access through RLS.',
      });
    } else if (status === 'TIMED_OUT') {
      console.error(`[Realtime] Timed out subscribing to ${table}`, {
        channel: channelName,
        filter: filter || null,
        config,
      });
    } else if (status === 'CLOSED') {
      console.warn(`[Realtime] Channel closed for ${table}`, {
        channel: channelName,
        filter: filter || null,
      });
    }
  });

  // Return cleanup function
  return () => {
    supabase.removeChannel(channel);
    console.log(`[Realtime] Unsubscribed from ${table}`);
  };
}

/**
 * Subscribe to multiple tables at once
 */
export function subscribeToTables(
  subscriptions: SubscriptionOptions[]
): () => void {
  const unsubscribers = subscriptions.map(sub => subscribeToTable(sub));

  return () => {
    unsubscribers.forEach(unsub => unsub());
  };
}

/**
 * Subscribe to school-specific changes
 */
export function subscribeToSchoolData(
  schoolId: string,
  callbacks: {
    onBehaviorChange?: () => void;
    onExitChange?: () => void;
    onAttendanceChange?: () => void;
    onAlertChange?: () => void;
  }
): () => void {
  const subscriptions: SubscriptionOptions[] = [];

  if (callbacks.onBehaviorChange) {
    subscriptions.push({
      table: 'behavior_incidents',
      filter: `school_id=eq.${schoolId}`,
      onChange: callbacks.onBehaviorChange,
    });
  }

  if (callbacks.onExitChange) {
    subscriptions.push({
      table: 'exit_requests',
      filter: `school_id=eq.${schoolId}`,
      onChange: callbacks.onExitChange,
    });
  }

  if (callbacks.onAttendanceChange) {
    subscriptions.push({
      table: 'scan_sessions',
      filter: `school_id=eq.${schoolId}`,
      onChange: callbacks.onAttendanceChange,
    });
  }

  if (callbacks.onAlertChange) {
    subscriptions.push({
      table: 'alert_log',
      filter: `school_id=eq.${schoolId}`,
      onChange: callbacks.onAlertChange,
    });
  }

  return subscribeToTables(subscriptions);
}

/**
 * React Hook: Subscribe to table changes
 */
export function useRealtimeSubscription(options: SubscriptionOptions) {
  const { useEffect } = require('react');

  useEffect(() => {
    const unsubscribe = subscribeToTable(options);
    return unsubscribe;
  }, [options.table, options.filter]);
}

/**
 * React Hook: Subscribe to school data with React Query invalidation
 */
export function useSchoolRealtimeSync(
  schoolId: string,
  queryClient: any
) {
  const { useEffect } = require('react');

  useEffect(() => {
    if (!schoolId) return;

    const unsubscribe = subscribeToSchoolData(schoolId, {
      onBehaviorChange: () => {
        queryClient.invalidateQueries({ queryKey: ['behavior', schoolId] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
      },
      onExitChange: () => {
        queryClient.invalidateQueries({ queryKey: ['exits', schoolId] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
      },
      onAttendanceChange: () => {
        queryClient.invalidateQueries({ queryKey: ['attendance', schoolId] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
      },
      onAlertChange: () => {
        queryClient.invalidateQueries({ queryKey: ['alerts', schoolId] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
      },
    });

    return unsubscribe;
  }, [schoolId, queryClient]);
}

/**
 * Enable Realtime on Supabase (run this SQL once)
 * 
 * Run in Supabase SQL Editor:
 * 
 * -- Enable realtime for tables
 * ALTER PUBLICATION supabase_realtime ADD TABLE behavior_incidents;
 * ALTER PUBLICATION supabase_realtime ADD TABLE exit_requests;
 * ALTER PUBLICATION supabase_realtime ADD TABLE scan_sessions;
 * ALTER PUBLICATION supabase_realtime ADD TABLE alert_log;
 * 
 * -- Verify it's enabled
 * SELECT schemaname, tablename 
 * FROM pg_publication_tables 
 * WHERE pubname = 'supabase_realtime';
 */
