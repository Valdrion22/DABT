/**
 * Student Affairs Dashboard Client Component
 * 
 * Redesigned to match teacher dashboard structure
 * Features KPI cards, recent activity, and consistent layout
 * 
 * @version 3.0.0 - Teacher-style redesign
 */

'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import { NotificationsList } from '@/features/student-affairs/components/notifications-list';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';
import {
  Users,
  Search,
  FileText,
  Printer,
  QrCode,
  Bell,
  TrendingUp,
  CheckCircle2,
  Clock,
  Heart,
  LogOut,
  Flag,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface StudentAffairsDashboardProps {
  userName?: string;
  userNameAr?: string;
  schoolId?: string;
  userId?: string;
  role?: string;
}

interface ActivityItem {
  type: 'print' | 'request';
  student: string;
  timestamp: string;
  action: string;
  actionAr?: string;
}

export function StudentAffairsDashboard({
  userName = 'User',
  userNameAr = 'المستخدم',
  schoolId = '',
  userId = '',
  role = 'student_affairs',
}: StudentAffairsDashboardProps) {
  const router = useRouter();
  const { language } = useTranslation();

  // Enable unified realtime for Student Affairs
  useUnifiedRealtime({
    schoolId: schoolId || '',
    userId: userId || '',
    role: role || 'student_affairs',
  });

  // Fetch unread notifications count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['student-affairs-unread-count', schoolId],
    queryFn: async () => {
      if (!schoolId) return 0;
      // TODO: Enable after running migration add_student_affairs_notifications.sql
      return 0;
    },
    refetchInterval: 30000,
    enabled: false,
  });

  // Fetch real stats from database
  const { data: stats } = useQuery({
    queryKey: ['student-affairs-stats', schoolId],
    queryFn: async () => {
      if (!schoolId) return null;
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      
      // Parallel queries for efficiency
      const [studentsResult, printedTodayResult, activeCardsResult] = await Promise.all([
        // Total students
        supabase
          .from('students')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('is_active', true),
        
        // QR printed today from card_print_logs
        supabase
          .from('card_print_logs')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .gte('created_at', `${today}T00:00:00`)
          .lt('created_at', `${today}T23:59:59`),
        
        // Active cards (students with card_token set)
        supabase
          .from('students')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .not('card_token', 'is', null),
      ]);
      
      const totalStudents = studentsResult.count || 0;
      const qrPrintedToday = printedTodayResult.count || 0;
      const activeCards = activeCardsResult.count || 0;
      const printRate = totalStudents > 0 ? Math.round((activeCards / totalStudents) * 100) : 0;
      
      return {
        totalStudents,
        qrPrintedToday,
        pendingRequests: Math.max(0, totalStudents - activeCards), // Students without cards = pending
        activeCards,
        printRate,
      };
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30000, // Refresh every 30s
    enabled: !!schoolId,
  });

  // Fetch recent activity
  const { data: recentActivity = [] } = useQuery<ActivityItem[]>({
    queryKey: ['student-affairs-activity', schoolId],
    queryFn: async () => {
      if (!schoolId) return [];
      
      const supabase = createClient();
      
      // Get recent print logs with student names
      const { data: printLogs } = await supabase
        .from('card_print_logs')
        .select(`
          id,
          created_at,
          students!inner(full_name_ar, full_name_en),
          profiles!card_print_logs_printed_by_fkey(full_name_ar, full_name_en)
        `)
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (!printLogs) return [];
      
      return printLogs.map((log: any) => ({
        type: 'print' as const,
        student: log.students?.full_name_ar || 'Unknown',
        timestamp: log.created_at,
        action: 'QR Code Printed',
        actionAr: 'طُبع رمز QR'
      }));
    },
    staleTime: 5 * 60 * 1000,
    enabled: !!schoolId,
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { en: 'Good morning', ar: 'صباح الخير' };
    if (hour < 18) return { en: 'Good afternoon', ar: 'مساء الخير' };
    return { en: 'Good evening', ar: 'مساء الخير' };
  };

  const greeting = getGreeting();

  // Quick Actions - flat /dashboard/* URLs
  const quickActions = [
    {
      id: 'cards',
      label: 'Student Cards',
      labelAr: 'بطاقات الطلاب',
      icon: QrCode,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/cards'),
    },
    {
      id: 'health-cards',
      label: 'Health Cards',
      labelAr: 'البطاقات الصحية',
      icon: Heart,
      color: '#EC4899',
      bgColor: '#FCE7F3',
      onClick: () => router.push('/dashboard/health-cards'),
    },
    {
      id: 'print-all',
      label: 'Print All QR',
      labelAr: 'طباعة جميع QR',
      icon: Printer,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => router.push('/dashboard/print-all'),
    },
    {
      id: 'search',
      label: 'Find Student',
      labelAr: 'البحث عن طالب',
      icon: Search,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => router.push('/dashboard/find-student'),
    },
    {
      id: 'students',
      label: 'Students',
      labelAr: 'الطلاب',
      icon: Users,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => router.push('/dashboard/students'),
    },
    {
      id: 'active-exits',
      label: 'Active Exits',
      labelAr: 'الخروج النشط',
      icon: LogOut,
      color: '#F59E0B',
      bgColor: '#FEF3C7',
      onClick: () => router.push('/dashboard/active-exits'),
    },
    {
      id: 'late-returns',
      label: 'Late Returns',
      labelAr: 'تأخر العودة',
      icon: Clock,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => router.push('/dashboard/late-returns'),
    },
    {
      id: 'referrals',
      label: 'Referrals',
      labelAr: 'الإحالات',
      icon: Flag,
      color: '#A855F7',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/referrals'),
    },
    {
      id: 'reports',
      label: 'Reports',
      labelAr: 'التقارير',
      icon: FileText,
      color: '#8B5CF6',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/reports'),
    },
  ];

  // Hero Metrics
  const heroMetrics = stats ? (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        {
          label: 'Total Students',
          labelAr: 'إجمالي الطلاب',
          value: stats.totalStudents,
          icon: Users,
          color: '#3B82F6',
        },
        {
          label: 'Printed Today',
          labelAr: 'طُبع اليوم',
          value: stats.qrPrintedToday,
          icon: Printer,
          color: '#10B981',
        },
        {
          label: 'Active Cards',
          labelAr: 'البطاقات النشطة',
          value: stats.activeCards,
          icon: QrCode,
          color: '#7C3AED',
        },
        {
          label: 'Print Rate',
          labelAr: 'معدل الطباعة',
          value: `${stats.printRate}%`,
          icon: TrendingUp,
          color: '#22C55E',
        },
      ].map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 * index }}
          className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
        >
          <div className="flex items-center justify-between mb-3">
            <metric.icon className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{metric.value}</p>
          <p className="text-sm text-purple-200">
            {language === 'ar' ? metric.labelAr : metric.label}
          </p>
        </motion.div>
      ))}
    </div>
  ) : null;

  // Main Content
  const mainContent = (
    <div className="space-y-8">
      {/* KPI Cards - Teacher Style */}
      {stats && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
          {[
            {
              label: 'Total Students',
              labelAr: 'إجمالي الطلاب',
              value: stats.totalStudents,
              trend: `${stats.activeCards} active cards`,
              trendAr: `${stats.activeCards} بطاقة نشطة`,
              icon: Users,
              color: '#7C3AED',
              bgColor: '#F3E8FF',
            },
            {
              label: 'Printed Today',
              labelAr: 'طُبع اليوم',
              value: stats.qrPrintedToday,
              trend: `${stats.printRate}% completion rate`,
              trendAr: `${stats.printRate}% معدل الإنجاز`,
              icon: Printer,
              color: '#10B981',
              bgColor: '#D1FAE5',
            },
            {
              label: 'Pending Requests',
              labelAr: 'الطلبات المعلقة',
              value: stats.pendingRequests,
              trend: stats.pendingRequests > 0 ? 'Needs attention' : 'All clear',
              trendAr: stats.pendingRequests > 0 ? 'يحتاج انتباه' : 'كل شيء على ما يرام',
              icon: Clock,
              color: '#F59E0B',
              bgColor: '#FEF3C7',
            },
            {
              label: 'Notifications',
              labelAr: 'الإشعارات',
              value: unreadCount,
              trend: unreadCount > 0 ? 'Unread messages' : 'No new messages',
              trendAr: unreadCount > 0 ? 'رسائل غير مقروءة' : 'لا توجد رسائل جديدة',
              icon: Bell,
              color: '#EF4444',
              bgColor: '#FEE2E2',
            },
          ].map((metric, index) => (
            <motion.article
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 * index }}
              className="group relative overflow-hidden p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-500"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90">
                  {language === 'ar' ? metric.labelAr : metric.label}
                </h3>
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] transition-all duration-300 group-hover:scale-110"
                  style={{ background: metric.bgColor }}
                >
                  <metric.icon className="h-[18px] w-[18px]" style={{ color: metric.color }} strokeWidth={2.5} />
                </div>
              </div>

              <div className="flex items-baseline gap-2 mb-4">
                <span
                  className="text-4xl font-bold leading-none tracking-tight tabular-nums"
                  style={{ color: metric.color }}
                >
                  {metric.value}
                </span>
              </div>

              <p className="text-[13px] font-semibold leading-tight text-slate-500">
                {language === 'ar' ? metric.trendAr : metric.trend}
              </p>
            </motion.article>
          ))}
        </div>
      )}

      {/* Recent Activity */}
      <section className="bg-white rounded-[22px] shadow-sm p-6">
        <h2 className="text-lg font-bold mb-4 text-slate-700">
          {language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
        </h2>
        <div className="space-y-3">
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p>{language === 'ar' ? 'لا يوجد نشاط حديث' : 'No recent activity'}</p>
            </div>
          ) : (
            recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  activity.type === 'print' ? 'bg-green-100' : 'bg-orange-100'
                }`}>
                  {activity.type === 'print' ? (
                    <Printer className="w-5 h-5 text-green-600" />
                  ) : (
                    <Clock className="w-5 h-5 text-orange-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-700">
                    {language === 'ar' ? activity.actionAr || activity.action : activity.action}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activity.student} - {new Date(activity.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Notifications List */}
      <NotificationsList schoolId={schoolId} isRTL={language === 'ar'} />
    </div>
  );

  return (
    <UnifiedDashboardShell
      greeting={`${greeting.en}, ${userName}!`}
      greetingAr={`${greeting.ar}، ${userNameAr}!`}
      subtitle={stats ? `${stats.totalStudents} students registered, ${stats.qrPrintedToday} cards printed today` : 'Loading...'}
      subtitleAr={stats ? `${stats.totalStudents} طالب مسجل، ${stats.qrPrintedToday} بطاقة طُبعت اليوم` : 'جاري التحميل...'}
      heroMetrics={heroMetrics}
      quickActions={quickActions}
      onRefresh={async () => {
        window.location.reload();
      }}
      onSettings={() => router.push('/dashboard/settings')}
    >
      {mainContent}
    </UnifiedDashboardShell>
  );
}
