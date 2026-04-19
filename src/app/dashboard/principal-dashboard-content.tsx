/**
 * Principal Dashboard Content
 * 
 * Dedicated dashboard for principals with:
 * - All students overview
 * - Exit rates and statistics
 * - Teachers management
 * - Schedule/Day editor
 * 
 * Uses the same UnifiedDashboardShell as teacher dashboard for consistent UI
 * 
 * @version 3.0.0 - Optimized with React Query
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import {
  Users,
  LogOut,
  GraduationCap,
  Calendar,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Flag,
  Search,
  FileText,
} from 'lucide-react';
import { TeachersTab } from '@/components/principal/tabs/teachers-tab';
import { SystemTab } from '@/components/principal/tabs/system-tab';
import { StudentsTab } from '@/components/principal/tabs/students-tab';
import { LiveViewTab } from '@/components/principal/tabs/live-view-tab';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';
interface PrincipalDashboardContentProps {
  userName: string;
  initialStats: any;
  schoolId: string;
}

type TabType = 'overview' | 'students' | 'exits' | 'teachers' | 'schedule';

export function PrincipalDashboardContent({
  userName,
  initialStats,
  schoolId,
}: PrincipalDashboardContentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { language } = useLanguage();
  const { t, isArabic } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Use React Query for real-time stats with SSR data
  const { data: stats = initialStats } = useQuery({
    queryKey: ['principal-stats', schoolId],
    queryFn: async () => {
      if (!schoolId) return initialStats;
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      // Fetch all stats in parallel
      const [
        studentsResult,
        teachersResult,
        exitsResult,
        incidentsResult,
        attendanceResult,
      ] = await Promise.all([
        // Total students
        supabase
          .from('students')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('is_active', true),
        
        // Total teachers
        supabase
          .from('users')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('role', 'teacher')
          .eq('is_active', true),
        
        // Exit stats
        supabase
          .from('exit_requests')
          .select('id, status')
          .eq('school_id', schoolId)
          .gte('created_at', `${today}T00:00:00`),
        
        // Behavior incidents
        supabase
          .from('behavior_incidents')
          .select('id')
          .eq('school_id', schoolId)
          .gte('incident_time', `${today}T00:00:00`),
        
        // Attendance (placeholder - would need scan_events table)
        Promise.resolve({ data: [], count: 0 }),
      ]);
      
      const activeExits = (exitsResult.data || []).filter((e: any) => e.status === 'approved').length;
      const pendingExits = (exitsResult.data || []).filter((e: any) => e.status === 'pending').length;
      
      return {
        totalStudents: studentsResult.count || 0,
        totalTeachers: teachersResult.count || 0,
        activeExits,
        pendingExits,
        incidentsToday: incidentsResult.data?.length || 0,
        attendanceRate: initialStats?.attendanceRate || 95,
        presentToday: initialStats?.presentToday || 0,
        absentToday: initialStats?.absentToday || 0,
        lateToday: initialStats?.lateToday || 0,
        highRiskStudents: initialStats?.highRiskStudents || 0,
      };
    },
    initialData: initialStats,
    staleTime: 30000, // Cache for 30 seconds
    refetchInterval: 60000, // Auto-refresh every minute
  });

  // Manual refresh function
  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ['principal-stats'] });
      router.refresh();
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      setIsRefreshing(false);
    }
  };

  // Generate time-based greeting (same as teacher dashboard)
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('greeting.morning');
    if (hour < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  };

  const greeting = getGreeting();

  const quickActions = [
    {
      id: 'students',
      label: t('principal.allStudents'),
      labelAr: t('principal.allStudents'),
      icon: Users,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      onClick: () => setActiveTab('students'),
    },
    {
      id: 'exits',
      label: t('principal.liveView'),
      labelAr: t('principal.liveView'),
      icon: LogOut,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => setActiveTab('exits'),
      badge: stats?.activeExits || 0,
    },
    {
      id: 'teachers',
      label: t('principal.teachers'),
      labelAr: t('principal.teachers'),
      icon: GraduationCap,
      color: '#8B5CF6',
      bgColor: '#F3E8FF',
      onClick: () => setActiveTab('teachers'),
    },
    {
      id: 'schedule',
      label: t('principal.schedule'),
      labelAr: t('principal.schedule'),
      icon: Calendar,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => setActiveTab('schedule'),
    },
    {
      id: 'behavior',
      label: t('behavior.behavior'),
      labelAr: t('behavior.behavior'),
      icon: Flag,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => router.push('/dashboard/behavior'),
      badge: stats?.incidentsToday || 0,
    },
    {
      id: 'search',
      label: t('nav.findStudent'),
      labelAr: t('nav.findStudent'),
      icon: Search,
      color: '#06B6D4',
      bgColor: '#CFFAFE',
      onClick: () => router.push('/dashboard/find-student'),
    },
    {
      id: 'reports',
      label: t('dashboard.reports'),
      labelAr: t('dashboard.reports'),
      icon: FileText,
      color: '#64748B',
      bgColor: '#F1F5F9',
      onClick: () => router.push('/dashboard/reports'),
    },
    {
      id: 'analytics',
      label: t('dashboard.analytics'),
      labelAr: t('dashboard.analytics'),
      icon: BarChart3,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/dashboard/analytics'),
    },
  ];

  // Principal metrics (matching teacher dashboard style)
  const metrics = [
    {
      label: t('principal.totalStudents'),
      labelAr: t('principal.totalStudents'),
      value: stats?.totalStudents || 0,
      icon: Users,
      color: '#7C3AED',
    },
    {
      label: t('stats.attendanceRate'),
      labelAr: t('stats.attendanceRate'),
      value: `${stats?.attendanceRate || 0}%`,
      icon: TrendingUp,
      color: '#10B981',
    },
    {
      label: t('principal.activeExits'),
      labelAr: t('principal.activeExits'),
      value: stats?.activeExits || 0,
      icon: LogOut,
      color: '#F97316',
    },
    {
      label: t('stats.incidentsToday'),
      labelAr: t('stats.incidentsToday'),
      value: stats?.incidentsToday || 0,
      icon: AlertTriangle,
      color: '#EF4444',
    },
  ];

  // Hero Metrics (same style as teacher dashboard)
  const heroMetrics = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {metrics.map((metric, index) => (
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
          <p className="text-sm text-purple-200">{isArabic ? metric.labelAr : metric.label}</p>
        </motion.div>
      ))}
    </div>
  );

  // Main Content based on active tab
  const mainContent = (
    <AnimatePresence mode="wait">
      {activeTab === 'overview' && (
        <motion.div
          key="overview"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="space-y-8"
        >
          {/* KPI Cards - Same style as teacher dashboard */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <motion.article
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * index }}
                className="group relative overflow-hidden p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-500"
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90">
                    {isArabic ? metric.labelAr : metric.label}
                  </h3>
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] transition-all duration-300 group-hover:scale-110"
                    style={{ background: `${metric.color}20` }}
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
                  {t('principal.schoolWide')}
                </p>
              </motion.article>
            ))}
          </div>

          {/* Detailed Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Attendance Breakdown */}
            <section className="bg-white rounded-[22px] shadow-sm p-6 border border-white/60">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-green-100">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{t('attendance.attendance')}</h3>
                  <p className="text-xs text-slate-500">{t('principal.todayStatus')}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('attendance.present')}</span>
                  <span className="font-bold text-green-600">{stats?.presentToday || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('attendance.absent')}</span>
                  <span className="font-bold text-red-600">{stats?.absentToday || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('attendance.late')}</span>
                  <span className="font-bold text-orange-600">{stats?.lateToday || 0}</span>
                </div>
              </div>
            </section>

            {/* Exit Statistics */}
            <section className="bg-white rounded-[22px] shadow-sm p-6 border border-white/60">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-orange-100">
                  <LogOut className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{t('principal.exitRequests')}</h3>
                  <p className="text-xs text-slate-500">{t('principal.currentStatus')}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('student.active')}</span>
                  <span className="font-bold text-orange-600">{stats?.activeExits || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('exits.pending')}</span>
                  <span className="font-bold text-yellow-600">{stats?.pendingExits || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('principal.completed')}</span>
                  <span className="font-bold text-green-600">0</span>
                </div>
              </div>
            </section>

            {/* Behavior Overview */}
            <section className="bg-white rounded-[22px] shadow-sm p-6 border border-white/60">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-red-100">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{t('behavior.behavior')}</h3>
                  <p className="text-xs text-slate-500">{t('principal.todayIncidents')}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('principal.total')}</span>
                  <span className="font-bold text-slate-900">{stats?.incidentsToday || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('principal.highRisk')}</span>
                  <span className="font-bold text-red-600">{stats?.highRiskStudents || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('principal.resolved')}</span>
                  <span className="font-bold text-green-600">0</span>
                </div>
              </div>
            </section>
          </div>

          {/* Quick Access Tabs */}
          <section className="bg-white rounded-[22px] shadow-sm p-6 border border-white/60">
            <h3 className="font-bold text-slate-900 mb-4">{t('principal.quickAccess')}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button
                onClick={() => setActiveTab('students')}
                className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 hover:shadow-lg transition-all text-left group"
              >
                <Users className="w-6 h-6 text-green-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-900 text-sm">{t('principal.allStudents')}</p>
                <p className="text-xs text-slate-500 mt-1">{stats?.totalStudents || 0} {t('principal.students')}</p>
              </button>

              <button
                onClick={() => setActiveTab('exits')}
                className="p-4 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 hover:shadow-lg transition-all text-left group"
              >
                <LogOut className="w-6 h-6 text-orange-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-900 text-sm">{t('principal.liveView')}</p>
                <p className="text-xs text-slate-500 mt-1">{stats?.activeExits || 0} {t('principal.active')}</p>
              </button>

              <button
                onClick={() => setActiveTab('teachers')}
                className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200 hover:shadow-lg transition-all text-left group"
              >
                <GraduationCap className="w-6 h-6 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-900 text-sm">{t('principal.teachers')}</p>
                <p className="text-xs text-slate-500 mt-1">{stats?.totalTeachers || 0} {t('roles.teacher')}</p>
              </button>

              <button
                onClick={() => setActiveTab('schedule')}
                className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 hover:shadow-lg transition-all text-left group"
              >
                <Calendar className="w-6 h-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-900 text-sm">{t('principal.schedule')}</p>
                <p className="text-xs text-slate-500 mt-1">{t('principal.dayTemplates')}</p>
              </button>
            </div>
          </section>

          {/* Role-specific message - Same style as teacher dashboard */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 mb-1">{t('principal.principalDashboard')}</h3>
                <p className="text-sm text-slate-600">
                  {t('principal.principalAccess')}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'students' && (
        <motion.div
          key="students"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <StudentsTab />
        </motion.div>
      )}

      {activeTab === 'exits' && (
        <motion.div
          key="exits"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <LiveViewTab />
        </motion.div>
      )}

      {activeTab === 'teachers' && (
        <motion.div
          key="teachers"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <TeachersTab />
        </motion.div>
      )}

      {activeTab === 'schedule' && (
        <motion.div
          key="schedule"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <SystemTab />
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Subtitle based on active tab
  const getSubtitle = () => {
    if (activeTab === 'overview') {
      return `${stats?.totalStudents || 0} students, ${stats?.attendanceRate || 0}% attendance rate`;
    }
    if (activeTab === 'students') return 'Manage all students in the school';
    if (activeTab === 'exits') return 'Real-time exit monitoring';
    if (activeTab === 'teachers') return 'Teacher performance and schedules';
    if (activeTab === 'schedule') return 'Configure day templates and rules';
    return '';
  };

  return (
    <UnifiedDashboardShell
      greeting={`${greeting}, ${userName}!`}
      greetingAr={`${greeting}، ${userName}!`}
      subtitle={getSubtitle()}
      subtitleAr={getSubtitle()}
      heroMetrics={heroMetrics}
      quickActions={quickActions}
      onRefresh={handleRefresh}
      onNotifications={() => router.push('/notifications')}
      onSettings={() => router.push('/dashboard/settings')}
    >
      {mainContent}
    </UnifiedDashboardShell>
  );
}
