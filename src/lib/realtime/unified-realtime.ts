/**
 * Unified Real-Time System
 * 
 * Synchronizes all dashboards across all roles in real-time
 * When ANY action happens, ALL relevant dashboards update instantly
 * 
 * Features:
 * - Exit status changes → Update Teacher, Student Affairs, Principal
 * - Attendance changes → Update Teacher, Absence Officer, Principal
 * - Behavior incidents → Update Teacher, Principal
 * - Referral arrivals → Update Teacher, Student Affairs, Principal
 * - Health card changes → Update Student Affairs, Principal
 */

'use client';

import { useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface RealtimeConfig {
  schoolId: string;
  userId: string;
  role: string;
  onUpdate?: (event: RealtimeEvent) => void;
}

export interface RealtimeEvent {
  table: string;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  old: any;
  new: any;
  timestamp: string;
}

/**
 * Unified real-time hook for all dashboards
 * Automatically subscribes to relevant channels based on role
 */
export function useUnifiedRealtime(config: RealtimeConfig) {
  const queryClient = useQueryClient();
  const supabase = createClient();
  
  const invalidateQueries = useCallback((table: string, event: RealtimeEvent) => {
    console.log(`🔄 Real-time update: ${table} ${event.eventType}`);
    
    // Invalidate all relevant queries based on table
    switch (table) {
      case 'exit_requests':
        // Invalidate exit-related queries for ALL roles
        queryClient.invalidateQueries({ queryKey: ['exits'] });
        queryClient.invalidateQueries({ queryKey: ['active-exits'] });
        queryClient.invalidateQueries({ queryKey: ['late-returns'] });
        queryClient.invalidateQueries({ queryKey: ['late-return-alerts'] });
        queryClient.invalidateQueries({ queryKey: ['student-affairs-active-exits'] });
        queryClient.invalidateQueries({ queryKey: ['student-affairs-stats'] });
        queryClient.invalidateQueries({ queryKey: ['leadership-overview'] });
        queryClient.invalidateQueries({ queryKey: ['live-movement'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard-pending-counts'] });
        queryClient.invalidateQueries({ queryKey: ['teacher-schedule'] });
        queryClient.invalidateQueries({ queryKey: ['teacher-stats'] });
        break;
      
      case 'attendance_logs':
      case 'scan_events':
        // Invalidate attendance queries for ALL roles
        queryClient.invalidateQueries({ queryKey: ['attendance'] });
        queryClient.invalidateQueries({ queryKey: ['teacher-schedule'] });
        queryClient.invalidateQueries({ queryKey: ['teacher-scans'] });
        queryClient.invalidateQueries({ queryKey: ['attendance-officer'] });
        queryClient.invalidateQueries({ queryKey: ['attendance-officer-stats'] });
        queryClient.invalidateQueries({ queryKey: ['absences'] });
        queryClient.invalidateQueries({ queryKey: ['daily-absences'] });
        queryClient.invalidateQueries({ queryKey: ['first-period'] });
        queryClient.invalidateQueries({ queryKey: ['student-periods'] });
        queryClient.invalidateQueries({ queryKey: ['student-search'] });
        queryClient.invalidateQueries({ queryKey: ['audit-log'] });
        queryClient.invalidateQueries({ queryKey: ['student-timeline'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        queryClient.invalidateQueries({ queryKey: ['leadership-overview'] });
        queryClient.invalidateQueries({ queryKey: ['missing-classes'] });
        queryClient.invalidateQueries({ queryKey: ['grade-rates'] });
        break;
      
      case 'behavior_incidents':
        // Invalidate behavior queries for ALL roles
        queryClient.invalidateQueries({ queryKey: ['behavior'] });
        queryClient.invalidateQueries({ queryKey: ['behavior-incidents'] });
        queryClient.invalidateQueries({ queryKey: ['behavior-history'] });
        queryClient.invalidateQueries({ queryKey: ['student-history'] });
        queryClient.invalidateQueries({ queryKey: ['student-timeline'] });
        queryClient.invalidateQueries({ queryKey: ['referrals'] });
        queryClient.invalidateQueries({ queryKey: ['referrals-overview'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard-pending-counts'] });
        queryClient.invalidateQueries({ queryKey: ['leadership-overview'] });
        break;
      
      case 'administrative_referrals':
        // Invalidate referral queries for ALL roles
        queryClient.invalidateQueries({ queryKey: ['referrals'] });
        queryClient.invalidateQueries({ queryKey: ['referrals-overview'] });
        queryClient.invalidateQueries({ queryKey: ['leadership-referrals'] });
        queryClient.invalidateQueries({ queryKey: ['student-affairs-referrals'] });
        queryClient.invalidateQueries({ queryKey: ['student-timeline'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard-pending-counts'] });
        queryClient.invalidateQueries({ queryKey: ['leadership-overview'] });
        break;
      
      case 'health_cards':
        // Invalidate health card queries
        queryClient.invalidateQueries({ queryKey: ['health-cards'] });
        queryClient.invalidateQueries({ queryKey: ['health-cards-search'] });
        queryClient.invalidateQueries({ queryKey: ['leadership-cards'] });
        queryClient.invalidateQueries({ queryKey: ['student-affairs-health-cards'] });
        queryClient.invalidateQueries({ queryKey: ['student-timeline'] });
        queryClient.invalidateQueries({ queryKey: ['exit-health-card-check'] });
        queryClient.invalidateQueries({ queryKey: ['student-context'] });
        break;
      
      case 'students':
        // Invalidate student queries
        queryClient.invalidateQueries({ queryKey: ['students'] });
        queryClient.invalidateQueries({ queryKey: ['student-search'] });
        queryClient.invalidateQueries({ queryKey: ['students-search'] });
        queryClient.invalidateQueries({ queryKey: ['teacher-students'] });
        queryClient.invalidateQueries({ queryKey: ['cards-summary'] });
        queryClient.invalidateQueries({ queryKey: ['student-timeline'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        break;
    }
    
    // Call custom handler if provided
    if (config.onUpdate) {
      config.onUpdate(event);
    }
  }, [queryClient, config]);
  
  useEffect(() => {
    const channels: RealtimeChannel[] = [];
    const channelId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Subscribe to exit_requests changes
    const exitsChannel = supabase.channel(`exits:${config.schoolId}:${channelId}`);
    
    exitsChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
          filter: `school_id=eq.${config.schoolId}`,
        },
        (payload) => {
          invalidateQueries('exit_requests', {
            table: 'exit_requests',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();
    
    channels.push(exitsChannel);
    
    // Subscribe to attendance_logs changes
    const attendanceChannel = supabase.channel(`attendance:${config.schoolId}:${channelId}`);
    
    attendanceChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance_logs',
          filter: `school_id=eq.${config.schoolId}`,
        },
        (payload) => {
          invalidateQueries('attendance_logs', {
            table: 'attendance_logs',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();
    
    channels.push(attendanceChannel);

    // Subscribe to scan_events changes (alternate write path used by some scanner flows)
    const scanEventsChannel = supabase.channel(`scan-events:${config.schoolId}:${channelId}`);
    
    scanEventsChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'scan_events',
          filter: `school_id=eq.${config.schoolId}`,
        },
        (payload) => {
          invalidateQueries('scan_events', {
            table: 'scan_events',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();

    channels.push(scanEventsChannel);

    // Subscribe to behavior_incidents changes
    const behaviorChannel = supabase.channel(`behavior:${config.schoolId}:${channelId}`);
    
    behaviorChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'behavior_incidents',
          filter: `school_id=eq.${config.schoolId}`,
        },
        (payload) => {
          invalidateQueries('behavior_incidents', {
            table: 'behavior_incidents',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();
    
    channels.push(behaviorChannel);
    
    // Subscribe to administrative_referrals changes
    const referralsChannel = supabase.channel(`referrals:${config.schoolId}:${channelId}`);
    
    referralsChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'administrative_referrals',
          filter: `school_id=eq.${config.schoolId}`,
        },
        (payload) => {
          invalidateQueries('administrative_referrals', {
            table: 'administrative_referrals',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();
    
    channels.push(referralsChannel);
    
    // Subscribe to health_cards changes (all roles - teachers need rules for exit creation)
    const healthCardsChannel = supabase.channel(`health-cards:${config.schoolId}:${channelId}`);
    
    healthCardsChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'health_cards',
        filter: `school_id=eq.${config.schoolId}`,
      },
      (payload) => {
          invalidateQueries('health_cards', {
            table: 'health_cards',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();
    
    channels.push(healthCardsChannel);
    
    // Subscribe to students changes
    const studentsChannel = supabase.channel(`students:${config.schoolId}:${channelId}`);
    
    studentsChannel
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'students',
          filter: `school_id=eq.${config.schoolId}`,
        },
        (payload) => {
          invalidateQueries('students', {
            table: 'students',
            eventType: payload.eventType as any,
            old: payload.old,
            new: payload.new,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe();
    
    channels.push(studentsChannel);
    
    console.log(`✅ Real-time subscribed to ${channels.length} channels for ${config.role}`);
    
    // Cleanup on unmount
    return () => {
      console.log(`🔌 Unsubscribing from ${channels.length} real-time channels`);
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [config.schoolId, config.userId, config.role, supabase, invalidateQueries]);
}

/**
 * Real-time presence system
 * Shows who is currently online in the dashboard
 */
export function useRealtimePresence(config: RealtimeConfig) {
  const supabase = createClient();
  
  useEffect(() => {
    const channel = supabase.channel(`presence:${config.schoolId}`, {
      config: {
        presence: {
          key: config.userId,
        },
      },
    });
    
    // Track presence
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        console.log('👥 Online users:', Object.keys(state).length);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('👋 User joined:', key);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('👋 User left:', key);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: config.userId,
            role: config.role,
            online_at: new Date().toISOString(),
          });
        }
      });
    
    return () => {
      channel.unsubscribe();
    };
  }, [config.schoolId, config.userId, config.role, supabase]);
}

/**
 * Broadcast a custom event to all connected clients
 */
export function useBroadcast(schoolId: string) {
  const supabase = createClient();
  
  const broadcast = useCallback(async (event: string, payload: any) => {
    const channel = supabase.channel(`broadcast:${schoolId}`);
    
    await channel.send({
      type: 'broadcast',
      event,
      payload,
    });
    
    console.log(`📡 Broadcasted ${event}:`, payload);
  }, [schoolId, supabase]);
  
  return { broadcast };
}
