/**
 * Teacher Dashboard Client Component - REFACTORED
 * 
 * Receives data as props from Server Component
 * Uses real-time hooks for live updates
 * Handles UI interactions
 * 
 * @version 2.0.0 - Props-based with Real-time Updates
 */

'use client';

import { useRouter } from 'next/navigation';
import { useRealtimeStats } from '@/hooks/use-realtime-stats';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import { useTranslation } from '@/lib/i18n';
import {
  QrCode,
  LogOut,
  Flag,
  Users,
  Search,
  FileText,
  TrendingUp,
  Calendar,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface TeacherDashboardClientProps {
  initialStats: any;
  initialActivity: any[];
  schoolId: number;
  userName: string;
  userId: string;
  role: string;
}

export function TeacherDashboardClient({
  initialStats,
  initialActivity,
  schoolId,
  userName,
  userId,
  role,
}: TeacherDashboardClientProps) {
  const router = useRouter();
  const { t, language } = useTranslation();
  
  // Use real-time hook for live stats updates
  const stats = useRealtimeStats(initialStats);

  // Enable unified realtime for Teacher
  useUnifiedRealtime({
    schoolId: String(schoolId),
    userId: userId,
    role: role,
  });

  // Quick Actions
  const quickActions = [
    {
      id: 'attendance',
      label: 'Take Attendance',
      labelAr: 'أخذ الحضور',
      icon: QrCode,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/attendance'),
    },
    {
      id: 'exits',
      label: 'Exit Scanner',
      labelAr: 'ماسح الخروج',
      icon: LogOut,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => router.push('/dashboard/exits'),
    },
    {
      id: 'behavior',
      label: 'Behavior',
      labelAr: 'السلوك',
      icon: Flag,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => router.push('/dashboard/behavior/new?step=0'),
      badge: stats?.pendingIncidents || 0,
    },
    {
      id: 'students',
      label: 'Students',
      labelAr: 'الطلاب',
      icon: Users,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => router.push('/dashboard/students'),
    },
    {
      id: 'search',
      label: 'Find Student',
      labelAr: 'بحث عن طالب',
      icon: Search,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => router.push('/dashboard/find-student'),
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

  // Generate time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { en: 'Good morning', ar: 'صباح الخير' };
    if (hour < 18) return { en: 'Good afternoon', ar: 'مساء الخير' };
    return { en: 'Good evening', ar: 'مساء الخير' };
  };

  const greeting = getGreeting();

  // Hero Metrics
  const heroMetrics = stats ? (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        {
          label: 'Attendance Rate',
          labelAr: 'معدل الحضور',
          value: `${stats.attendanceRate || 0}%`,
          icon: TrendingUp,
          color: '#10B981',
        },
        {
          label: t.teacher.studentsMarked,
          labelAr: 'الطلاب المسجلون',
          value: `${stats.studentsMarked || 0}/${stats.totalStudents || 0}`,
          icon: Users,
          color: '#3B82F6',
        },
        {
          label: t.stats.classesToday,
          labelAr: 'الحصص اليوم',
          value: stats.classesToday || 0,
          icon: Calendar,
          color: '#22C55E',
        },
        {
          label: t.stats.needsAttention,
          labelAr: 'يحتاج انتباه',
          value: stats.needsAttention || 0,
          icon: AlertTriangle,
          color: '#F59E0B',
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
          <p className="text-sm text-purple-200">{metric.label}</p>
        </motion.div>
      ))}
    </div>
  ) : null;

  // Main Content
  const mainContent = (
    <div className="space-y-8">
      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
          {[
            {
              label: 'Attendance Rate',
              labelAr: 'معدل الحضور',
              value: `${stats.attendanceRate || 0}%`,
              trend: (stats.attendanceRate || 0) > 85 ? '+2.1% from yesterday' : 'Below target',
              icon: TrendingUp,
              color: '#7C3AED',
              bgColor: '#F3E8FF',
            },
            {
              label: t.teacher.studentsMarked,
              labelAr: 'الطلاب المسجلون',
              value: stats.studentsMarked || 0,
              subValue: `/ ${stats.totalStudents || 0}`,
              trend: `${(stats.totalStudents || 0) - (stats.studentsMarked || 0)} students pending`,
              icon: Users,
              color: '#3B82F6',
              bgColor: '#DBEAFE',
            },
            {
              label: t.stats.classesToday,
              labelAr: 'الحصص اليوم',
              value: stats.classesToday || 0,
              trend: `${stats.classesCompleted || 0} completed`,
              icon: Calendar,
              color: '#22C55E',
              bgColor: '#DCFCE7',
            },
            {
              label: t.stats.needsAttention,
              labelAr: 'يحتاج انتباه',
              value: stats.needsAttention || 0,
              trend: (stats.needsAttention || 0) > 0 ? t.teacher.immediateReviewRequired : t.teacher.allStudentsMarked,
              icon: AlertTriangle,
              color: '#F59E0B',
              bgColor: '#FEF3C7',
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
                  {metric.label}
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
                {metric.subValue && (
                  <span className="text-xl font-semibold text-slate-400/80 leading-none">
                    {metric.subValue}
                  </span>
                )}
              </div>

              <p className="text-[13px] font-semibold leading-tight text-slate-500">
                {metric.trend}
              </p>
            </motion.article>
          ))}
        </div>
      )}

      {/* Recent Activity */}
      <section className="bg-white rounded-[22px] shadow-sm p-6">
        <h2 className="text-lg font-bold mb-4 text-slate-700">{t.stats.recentActivity}</h2>
        <div className="space-y-3">
          {initialActivity.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p>{t.stats.noRecentActivity}</p>
            </div>
          ) : (
            initialActivity.slice(0, 5).map((activity: any, index: number) => (
              <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-700">
                    {activity.type === 'attendance' ? 'Attendance recorded' : 
                     activity.type === 'behavior' ? 'Behavior incident' : 
                     'Exit request'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activity.student || 'Student'} - {new Date(String(activity.timestamp)).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );

  return (
    <UnifiedDashboardShell
      greeting={`${greeting.en}, ${userName}!`}
      greetingAr={`${greeting.ar}، ${userName}!`}
      subtitle={stats ? t.teacher.youHaveClassesToday.replace('{classes}', String(stats.classesToday || 0)).replace('{students}', String(stats.studentsMarked || 0)) : t.common.loading}
      subtitleAr={stats ? `لديك ${stats.classesToday || 0} حصص اليوم و ${stats.studentsMarked || 0} طالب مسجل.` : 'جاري التحميل...'}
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
