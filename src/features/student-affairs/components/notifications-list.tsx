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
  X
} from 'lucide-react';
import { StudentProfileView } from './student-profile-view';

interface Notification {
  id: string;
  school_id: string;
  student_id: number;
  notification_type: 'behavior_level_3' | 'exit_to_office';
  related_entity_type: 'behavior_incident' | 'exit_request';
  related_entity_id: string;
  title: string;
  title_ar: string;
  message: string;
  message_ar: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  is_read: boolean;
  is_resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
  resolution_notes: string | null;
  created_at: string;
  student?: {
    full_name_ar: string;
    full_name_en: string;
    grade: number;
    section: string;
  };
}

interface NotificationsListProps {
  schoolId: string;
  isRTL?: boolean;
}

export function NotificationsList({ schoolId, isRTL = true }: NotificationsListProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'resolved'>('unread');
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  // Fetch notifications with student data
  // TODO: Enable after running migration add_student_affairs_notifications.sql
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['student-affairs-notifications', schoolId, filter],
    queryFn: async () => {
      // Temporarily return empty array until migration is run
      // const supabase = createClient();
      // let query = supabase
      //   .from('student_affairs_notifications')
      //   .select(`
      //     *,
      //     student:students!student_id (
      //       full_name_ar,
      //       full_name_en,
      //       grade,
      //       section
      //     )
      //   `)
      //   .eq('school_id', schoolId)
      //   .order('created_at', { ascending: false });

      // if (filter === 'unread') {
      //   query = query.eq('is_read', false);
      // } else if (filter === 'resolved') {
      //   query = query.eq('is_resolved', true);
      // }

      // const { data, error } = await query;
      // if (error) throw error;
      
      // return (data || []).map(n => ({
      //   ...n,
      //   student: Array.isArray(n.student) ? n.student[0] : n.student
      // })) as Notification[];
      return [];
    },
    refetchInterval: 30000, // Poll every 30 seconds
    enabled: false, // Disable until migration is run
  });

  // Mark as read mutation
  // TODO: Enable after running migration add_student_affairs_notifications.sql
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      // Temporarily disabled until migration is run
      console.log('Mark as read:', notificationId);
      // const supabase = createClient();
      // const { error } = await supabase
      //   .from('student_affairs_notifications')
      //   .update({ is_read: true, updated_at: new Date().toISOString() })
      //   .eq('id', notificationId);
      // 
      // if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-affairs-notifications'] });
    },
  });

  // Mark as resolved mutation
  // TODO: Enable after running migration add_student_affairs_notifications.sql
  const markAsResolvedMutation = useMutation({
    mutationFn: async ({ notificationId, notes }: { notificationId: string; notes?: string }) => {
      // Temporarily disabled until migration is run
      console.log('Mark as resolved:', notificationId, notes);
      // const supabase = createClient();
      // const { data: { user } } = await supabase.auth.getUser();
      // 
      // const { error } = await supabase
      //   .from('student_affairs_notifications')
      //   .update({ 
      //     is_resolved: true, 
      //     is_read: true,
      //     resolved_at: new Date().toISOString(),
      //     resolved_by: user?.id,
      //     resolution_notes: notes,
      //     updated_at: new Date().toISOString()
      //   })
      //   .eq('id', notificationId);
      // 
      // if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-affairs-notifications'] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      markAsReadMutation.mutate(notification.id);
    }
    setSelectedStudentId(notification.student_id);
  };

  const handleResolve = (notificationId: string) => {
    markAsResolvedMutation.mutate({ notificationId });
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border-2 border-slate-200">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-20 bg-slate-200 rounded" />
          <div className="h-20 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-3xl shadow-sm border-2 border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isRTL ? 'الإشعارات' : 'Notifications'}
                </h2>
                <p className="text-sm text-slate-600">
                  {unreadCount > 0 
                    ? isRTL 
                      ? `${unreadCount} إشعار غير مقروء` 
                      : `${unreadCount} unread`
                    : isRTL 
                      ? 'لا توجد إشعارات جديدة' 
                      : 'No new notifications'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2">
            {(['unread', 'all', 'resolved'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                  filter === f
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {f === 'unread' && (isRTL ? 'غير مقروء' : 'Unread')}
                {f === 'all' && (isRTL ? 'الكل' : 'All')}
                {f === 'resolved' && (isRTL ? 'محلول' : 'Resolved')}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {notifications.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Bell className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>{isRTL ? 'لا توجد إشعارات' : 'No notifications'}</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const nameParts = notification.student?.full_name_ar?.split(' ') || ['غير', 'معروف'];
                const initials = nameParts.length >= 2 
                  ? `${nameParts[0][0]}${nameParts[1][0]}` 
                  : nameParts[0].substring(0, 2);

                const severityColors = {
                  low: 'bg-blue-50 border-blue-200',
                  medium: 'bg-orange-50 border-orange-200',
                  high: 'bg-red-50 border-red-200',
                  critical: 'bg-red-100 border-red-300',
                };

                const iconColors = {
                  low: 'text-blue-600',
                  medium: 'text-orange-600',
                  high: 'text-red-600',
                  critical: 'text-red-700',
                };

                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer ${
                      !notification.is_read ? 'bg-purple-50/30' : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start gap-4">
                      {/* Student Avatar */}
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg flex-shrink-0">
                        <span className="text-white font-bold text-sm">{initials}</span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            {notification.notification_type === 'behavior_level_3' ? (
                              <Flag className={`w-5 h-5 ${iconColors[notification.severity]}`} />
                            ) : (
                              <LogOut className={`w-5 h-5 ${iconColors[notification.severity]}`} />
                            )}
                            <h3 className="font-bold text-slate-900 text-sm">
                              {isRTL ? notification.title_ar : notification.title}
                            </h3>
                          </div>
                          {!notification.is_read && (
                            <div className="w-2 h-2 rounded-full bg-purple-600 flex-shrink-0 mt-1" />
                          )}
                        </div>

                        <p className="text-sm text-slate-700 mb-2">
                          {notification.student?.full_name_ar} - Grade {notification.student?.grade}/{notification.student?.section}
                        </p>

                        <p className="text-xs text-slate-600 mb-3">
                          {isRTL ? notification.message_ar : notification.message}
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
                              {isRTL ? 'حل' : 'Resolve'}
                            </button>
                          )}

                          {notification.is_resolved && (
                            <span className="px-3 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              {isRTL ? 'محلول' : 'Resolved'}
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

      {/* Student Profile Modal */}
      {selectedStudentId && (
        <StudentProfileView
          studentId={selectedStudentId}
          schoolId={schoolId}
          onClose={() => setSelectedStudentId(null)}
        />
      )}
    </>
  );
}
