/**
 * Notification Tracking Hook
 * 
 * Track which notifications teacher has seen
 * Badge shows count of unseen items
 */

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface NotificationItem {
  id: string;
  type: 'exit' | 'behavior' | 'attendance';
  created_at: string;
  student_name?: string;
  status?: string;
  is_read?: boolean;
}

interface UseNotificationTrackingResult {
  unseenCount: number;
  notifications: NotificationItem[];
  markAsSeen: (id: string) => void;
  markAllAsSeen: () => void;
  isLoading: boolean;
}

const SEEN_KEY_PREFIX = 'notification_seen_';

export function useNotificationTracking(schoolId: string | null): UseNotificationTrackingResult {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  // Load seen IDs from localStorage
  useEffect(() => {
    if (!schoolId) return;
    
    const key = `${SEEN_KEY_PREFIX}${schoolId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const ids = JSON.parse(stored);
        setSeenIds(new Set(ids));
      } catch (e) {
        console.error('Failed to parse seen IDs:', e);
      }
    }
  }, [schoolId]);

  // Fetch notifications
  useEffect(() => {
    if (!schoolId) {
      setIsLoading(false);
      return;
    }

    const fetchNotifications = async () => {
      const supabase = createClient();

      try {
        const { data: alerts, error } = await supabase
          .from('alert_log')
          .select(`
            id,
            alert_type,
            title,
            message,
            severity,
            created_at,
            is_read
          `)
          .eq('school_id', schoolId)
          .eq('is_resolved', false)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const items: NotificationItem[] = (alerts || []).map((alert: any) => ({
          id: alert.id,
          type: alert.alert_type === 'exit' ? 'exit' : alert.alert_type === 'behavior' ? 'behavior' : 'attendance',
          created_at: alert.created_at,
          student_name: alert.title,
          status: alert.message,
          is_read: alert.is_read
        }));

        setNotifications(items);
      } catch (error) {

        console.error('Failed to fetch notifications:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();

    // Refresh every 5 minutes (reduced from 2min to cut DB requests)
    const interval = setInterval(fetchNotifications, 300000);
    return () => clearInterval(interval);
  }, [schoolId]);

  // Mark single notification as seen
  const markAsSeen = async (id: string) => {
    if (!schoolId) return;

    const newSeenIds = new Set(seenIds);
    newSeenIds.add(id);
    setSeenIds(newSeenIds);

    // Persist to localStorage
    const key = `${SEEN_KEY_PREFIX}${schoolId}`;
    localStorage.setItem(key, JSON.stringify([...newSeenIds]));
    
    // Update DB
    const supabase = createClient();
    try {
      const { error } = await (supabase as any)
        .from('alert_log')
        .update({ is_read: true })
        .eq('id', id);
      
      if (!error) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      }
    } catch (e) {
      console.error('Failed to mark alert as read', e);
    }
  };

  // Mark all as seen
  const markAllAsSeen = async () => {
    if (!schoolId) return;

    const allIds = new Set(notifications.map(n => n.id));
    setSeenIds(allIds);

    // Persist to localStorage
    const key = `${SEEN_KEY_PREFIX}${schoolId}`;
    localStorage.setItem(key, JSON.stringify([...allIds]));
    
    // Update DB
    const supabase = createClient();
    try {
      const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
      if (unreadIds.length > 0) {
        const { error } = await (supabase as any)
          .from('alert_log')
          .update({ is_read: true })
          .in('id', unreadIds);
        
        if (!error) {
          setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        }
      }
    } catch (e) {
      console.error('Failed to mark all alerts as read', e);
    }
  };

  // Calculate unseen count
  const unseenCount = notifications.filter(n => !n.is_read && !seenIds.has(n.id)).length;

  return {
    unseenCount,
    notifications,
    markAsSeen,
    markAllAsSeen,
    isLoading,
  };
}
