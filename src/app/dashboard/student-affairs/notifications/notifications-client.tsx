'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  Flag, 
  LogOut, 
  CheckCircle2, 
  Clock,
  AlertTriangle,
  Eye,
  Check,
  X,
  ArrowLeft,
  Filter,
  Heart,
  UserX,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/hooks/use-language';

import { useTranslation } from '@/lib/i18n';
interface Notification {
  id: string;
  school_id: string;
  alert_type: string;
  title: string;
  title_ar?: string;
  message: string;
  message_ar?: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  is_read: boolean;
  is_resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
  student_id?: number;
  teacher_id?: string;
  related_entity_type?: string;
  related_entity_id?: string;
  created_at: string;
  updated_at?: string;
  metadata?: any;
}

interface NotificationsPageClientProps {
  schoolId: string;
  userId: string;
}

export function NotificationsPageClient({
  const { t, language } = useLanguage();
 schoolId, userId }: NotificationsPageClientProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'exit' | 'behavior' | 'attendance' | 'health'>('all');
  const queryClient = useQueryClient();

  // Fetch notifications from alert_log
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['student-affairs-notifications', schoolId, filter, typeFilter],
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from('alert_log')
        .select('*')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });

      // Apply read/unread filter
      if (filter === 'unread') {
        query = query.eq('is_read', false);
      } else if (filter === 'read') {
        query = query.eq('is_read', true);
      }

      // Apply type filter
      if (typeFilter !== 'all') {
        query = query.eq('alert_type', typeFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return (data || []) as Notification[];
    },
    refetchInterval: 30000, // Poll every 30 seconds
    enabled: !!schoolId,
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from('alert_log')
        .update({ is_read: true, updated_at: new Date().toISOString() })
        .eq('id', notificationId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-affairs-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['student-affairs-unread-count'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
      
      if (unreadIds.length === 0) return;
      
      const { error } = await supabase
        .from('alert_log')
        .update({ is_read: true, updated_at: new Date().toISOString() })
        .in('id', unreadIds);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-affairs-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['student-affairs-unread-count'] });
    },
  });

  // Mark as resolved mutation
  const markAsResolvedMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('alert_log')
        .update({ 
          is_resolved: true, 
          is_read: true,
          resolved_at: new Date().toISOString(),
          resolved_by: user?.id || userId,
          updated_at: new Date().toISOString()
        })
        .eq('id', notificationId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-affairs-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['student-affairs-unread-count'] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleResolve = (notificationId: string) => {
    markAsResolvedMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'exit':
        return LogOut;
      case 'behavior':
        return Flag;
      case 'attendance':
        return UserX;
      case 'health':
        return Heart;
      default:
        return Bell;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'exit':
        return 'text-orange-600';
      case 'behavior':
        return 'text-red-600';
      case 'attendance':
        return 'text-purple-600';
      case 'health':
        return 'text-pink-600';
      default:
        return 'text-blue-600';
    }
  };

  const getSeverityColors = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-blue-50 border-blue-200';
      case 'medium':
        return 'bg-orange-50 border-orange-200';
      case 'high':
        return 'bg-red-50 border-red-200';
      case 'critical':
        return 'bg-red-100 border-red-300';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-slate-200 rounded w-1/3" />
            <div className="h-32 bg-slate-200 rounded" />
            <div className="h-32 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/dashboard/student-affairs')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-semibold">
              {t.dashboard.back_to_dashboard}
            </span>
          </button>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Bell className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  {t.dashboard.notifications}
                </h1>
                <p className="text-sm text-slate-600">
                  {notifications.length} {t.dashboard.notifications} • {unreadCount} {t.dashboard.unread}
                </p>
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={markAllAsReadMutation.isPending}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {t.dashboard.mark_all_as_read}
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border-2 border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {t.dashboard.filters}
            </h2>
          </div>

          <div className="space-y-4">
            {/* Read/Unread Filter */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">
                {t.dashboard.status}
              </label>
              <div className="flex gap-2">
                {(['all', 'unread', 'read'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                      filter === f
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f === 'all' && ({t.dashboard.all})}
                    {f === 'unread' && ({t.dashboard.unread})}
                    {f === 'read' && ({t.dashboard.read})}
                  </button>
                ))}
              </div>
            </div>

            {/* Type Filter */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">
                {t.dashboard.type}
              </label>
              <div className="flex flex-wrap gap-2">
                {(['all', 'exit', 'behavior', 'attendance', 'health'] as const).map((t) => {
                  const Icon = getTypeIcon(t);
                  return (
                    <button
                      key={t}
                      onClick={() => setTypeFilter(t)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                        typeFilter === t
                          ? 'bg-purple-600 text-white shadow-lg'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {t === 'all' && ({t.dashboard.all})}
                      {t === 'exit' && ({t.dashboard.exit})}
                      {t === 'behavior' && ({t.dashboard.behavior})}
                      {t === 'attendance' && ({t.dashboard.attendance})}
                      {t === 'health' && ({t.dashboard.health})}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-2xl shadow-sm border-2 border-slate-200 overflow-hidden">
          <div className="divide-y divide-slate-100 max-h-[calc(100vh-400px)] overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {notifications.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <Bell className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-lg font-semibold">{t.dashboard.no_notifications}</p>
                  <p className="text-sm">{t.dashboard.all_notifications_will_appear_here}</p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const TypeIcon = getTypeIcon(notification.alert_type);
                  const typeColor = getTypeColor(notification.alert_type);

                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`p-6 hover:bg-slate-50 transition-colors cursor-pointer ${
                        !notification.is_read ? 'bg-purple-50/30' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg flex-shrink-0`}>
                          <TypeIcon className="w-6 h-6 text-white" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-slate-900 text-base">
                                {isRTL ? (notification.title_ar || notification.title) : notification.title}
                              </h3>
                              <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                                notification.severity === 'critical' ? 'bg-red-100 text-red-700' :
                                notification.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                                notification.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                notification.severity === 'info' ? 'bg-blue-100 text-blue-700' :
                                'bg-slate-100 text-slate-700'
                              }`}>
                                {notification.severity.toUpperCase()}
                              </span>
                            </div>
                            {!notification.is_read && (
                              <div className="w-3 h-3 rounded-full bg-purple-600 flex-shrink-0 mt-1" />
                            )}
                          </div>

                          <p className="text-sm text-slate-700 mb-3">
                            {isRTL ? (notification.message_ar || notification.message) : notification.message}
                          </p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <Clock className="w-3 h-3" />
                              {new Date(notification.created_at).toLocaleString(isRTL ? 'ar-SA' : 'en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>

                            {!notification.is_resolved && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleResolve(notification.id);
                                }}
                                className="px-3 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200 transition-colors flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" />
                                {t.dashboard.resolve}
                              </button>
                            )}

                            {notification.is_resolved && (
                              <span className="px-3 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                {t.dashboard.resolved}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
