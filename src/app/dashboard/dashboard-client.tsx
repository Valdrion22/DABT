/**
 * Unified Dashboard Client Component
 * 
 * Shows different content based on user role
 * All roles use the same component with role-specific UI
 * 
 * @version 3.1.0 - Optimized with dynamic imports and code splitting
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';
import { PERFORMANCE_BUDGETS } from '@/lib/constants/performance-budgets';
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
  BarChart3,
  Settings,
  Bell,
} from 'lucide-react';
import { motion } from 'framer-motion';

// PERFORMANCE FIX 6: Dynamic imports for heavy components
// These are only loaded when needed, reducing initial bundle size
const PrincipalDashboardContent = dynamic(
  () => import('./principal-dashboard-content').then(mod => ({ default: mod.PrincipalDashboardContent })),
  {
    loading: () => <div className="animate-pulse p-8 bg-white rounded-2xl h-96" />,
    ssr: false,
  }
);

const ScheduleSection = dynamic(
  () => import('@/components/teacher/schedule-section').then(mod => ({ default: mod.ScheduleSection })),
  {
    loading: () => <div className="animate-pulse p-6 bg-white rounded-2xl h-64" />,
    ssr: false,
  }
);
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

interface DashboardClientProps {
  role: string;
  userName: string;
  initialStats: any;
  initialActivity: any[];
  schoolId: string;
}

export function DashboardClient({
  role,
  userName,
  initialStats,
  initialActivity,
  schoolId,
}: DashboardClientProps) {
  const router = useRouter();
  const { session } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Get teacher ID from session for schedule
  const teacherId = session?.personId;
  
  // If principal or vice principal, show dedicated principal dashboard
  if (role === 'principal' || role === 'vice_principal') {
    return (
      <PrincipalDashboardContent
        userName={userName}
        initialStats={initialStats}
        schoolId={schoolId}
      />
    );
  }
  
  // Teachers use the unified dashboard (not a separate component)
  // if (role === 'teacher') {
  //   return <TeacherDashboardContent />;
  // }
  
  // Use React Query for real-time stats with SSR data
  const { data: stats = initialStats } = useQuery({
    queryKey: ['dashboard-stats', schoolId, role],
    queryFn: async () => {
      if (!schoolId) return initialStats;
      
      const supabase = createClient();
      
      // Fetch stats based on role
      const [studentsResult, exitsResult, incidentsResult] = await Promise.all([
        // Total students
        supabase
          .from('students')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('is_active', true),
        
        // Pending exits
        supabase
          .from('exit_requests')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('status', 'pending'),
        
        // Pending incidents
        supabase
          .from('behavior_incidents')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId)
          .eq('resolution_status', 'pending'),
      ]);
      
      return {
        totalStudents: studentsResult.count || 0,
        pendingExits: exitsResult.count || 0,
        pendingIncidents: incidentsResult.count || 0,
        attendanceRate: initialStats?.attendanceRate || 0,
        studentsMarked: initialStats?.studentsMarked || 0,
        classesToday: initialStats?.classesToday || 0,
        needsAttention: incidentsResult.count || 0,
      };
    },
    enabled: !!schoolId,
    initialData: initialStats,
    staleTime: PERFORMANCE_BUDGETS.STALE_TIME,
    gcTime: PERFORMANCE_BUDGETS.GC_TIME,
    refetchInterval: 60000, // Auto-refresh every minute
  });

  // Recent activity query
  const { data: activity = initialActivity } = useQuery({
    queryKey: ['dashboard-activity', schoolId],
    queryFn: async () => {
      if (!schoolId) return initialActivity;
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      // Get recent activity (exits and behavior incidents)
      const { data: recentExits } = await supabase
        .from('exit_requests')
        .select(`
          id,
          created_at,
          students (full_name_ar, full_name_en)
        `)
        .eq('school_id', schoolId)
        .gte('created_at', `${today}T00:00:00`)
        .order('created_at', { ascending: false })
        .limit(5);
      
      return (recentExits || []).map((exit: any) => ({
        type: 'exit',
        student: exit.students?.full_name_en || exit.students?.full_name_ar || 'Student',
        timestamp: exit.created_at,
      }));
    },
    enabled: !!schoolId,
    initialData: initialActivity,
    staleTime: PERFORMANCE_BUDGETS.STALE_TIME,
  });

  // Manual refresh function
  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-activity'] }),
      ]);
      router.refresh();
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, queryClient, router]);

  // Generate time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('greeting.morning');
    if (hour < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  };

  const greeting = getGreeting();

  // Role-specific quick actions
  const getQuickActions = () => {
    const commonActions = [
      {
        id: 'attendance',
        label: t('actions.takeAttendance'),
        labelAr: t('actions.takeAttendance'),
        icon: QrCode,
        color: '#7C3AED',
        bgColor: '#F3E8FF',
        onClick: () => router.push('/dashboard/scanner'),
      },
      {
        id: 'exits',
        label: t('actions.exitRequests'),
        labelAr: t('actions.exitRequests'),
        icon: LogOut,
        color: '#F97316',
        bgColor: '#FFEDD5',
        onClick: () => router.push('/dashboard/exits'),
        badge: stats?.pendingExits || 0,
      },
      {
        id: 'behavior',
        label: t('actions.behavior'),
        labelAr: t('actions.behavior'),
        icon: Flag,
        color: '#EF4444',
        bgColor: '#FEE2E2',
        onClick: () => router.push('/dashboard/behavior'),
        badge: stats?.pendingIncidents || 0,
      },
      {
        id: 'students',
        label: t('actions.students'),
        labelAr: t('actions.students'),
        icon: Users,
        color: '#22C55E',
        bgColor: '#DCFCE7',
        onClick: () => router.push('/dashboard/students'),
      },
      {
        id: 'search',
        label: t('actions.findStudent'),
        labelAr: t('actions.findStudent'),
        icon: Search,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        onClick: () => router.push('/dashboard/find-student'),
      },
      {
        id: 'reports',
        label: t('actions.reports'),
        labelAr: t('actions.reports'),
        icon: FileText,
        color: '#8B5CF6',
        bgColor: '#F3E8FF',
        onClick: () => router.push('/dashboard/reports'),
      },
    ];

    // Add principal-specific actions
    if (role === 'principal' || role === 'vice_principal') {
      return [
        ...commonActions,
        {
          id: 'analytics',
          label: t('analytics'),
          labelAr: t('analytics'),
          icon: BarChart3,
          color: '#06B6D4',
          bgColor: '#CFFAFE',
          onClick: () => router.push('/dashboard/analytics'),
        },
        {
          id: 'settings',
          label: t('actions.settings'),
          labelAr: t('actions.settings'),
          icon: Settings,
          color: '#64748B',
          bgColor: '#F1F5F9',
          onClick: () => router.push('/dashboard/settings'),
        },
      ];
    }

    return commonActions;
  };

  const quickActions = getQuickActions();

  // Role-specific metrics
  const getMetrics = () => {
    if (role === 'principal' || role === 'vice_principal') {
      return [
        {
          label: t('stats.students'),
          labelAr: t('stats.students'),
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
          label: t('stats.activeExits'),
          labelAr: t('stats.activeExits'),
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
    }

    // Teacher metrics
    return [
      {
        label: t('stats.attendanceRate'),
        labelAr: t('stats.attendanceRate'),
        value: `${stats?.attendanceRate || 0}%`,
        icon: TrendingUp,
        color: '#10B981',
      },
      {
        label: t('stats.studentsMarked'),
        labelAr: t('stats.studentsMarked'),
        value: `${stats?.studentsMarked || 0}/${stats?.totalStudents || 0}`,
        icon: Users,
        color: '#3B82F6',
      },
      {
        label: t('stats.classesToday'),
        labelAr: t('stats.classesToday'),
        value: stats?.classesToday || 0,
        icon: Calendar,
        color: '#22C55E',
      },
      {
        label: t('stats.needsAttention'),
        labelAr: t('stats.needsAttention'),
        value: stats?.needsAttention || 0,
        icon: AlertTriangle,
        color: '#F59E0B',
      },
    ];
  };

  const metrics = getMetrics();

  // Hero Metrics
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
          <p className="text-sm text-purple-200">{metric.label}</p>
        </motion.div>
      ))}
    </div>
  );

  // Debug logging for teacher schedule
  console.log('📊 Dashboard render:', { role, teacherId, hasTeacherId: !!teacherId });

  // Main Content
  const mainContent = (
    <div className="space-y-8">
      {/* Teacher Schedule Section - Only for teachers */}
      {role === 'teacher' && teacherId && (
        <ScheduleSection teacherId={String(teacherId)} />
      )}

      {/* KPI Cards */}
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
                {metric.label}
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

            <p className="text-sm text-slate-600">
              {role === 'principal' || role === 'vice_principal' ? t('messages.schoolWide') : t('messages.yourClasses')}
            </p>
          </motion.article>
        ))}
      </div>

      {/* Recent Activity */}
      <section className="bg-white rounded-[22px] shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-700">{t('recentActivity')}</h2>
          <Bell className="w-5 h-5 text-slate-400" />
        </div>
        <div className="space-y-3">
          {initialActivity.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p>{t('noActivity')}</p>
            </div>
          ) : (
            activity.slice(0, 5).map((activityItem: any, index: number) => (
              <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  {activityItem.type === 'attendance' ? <Users className="w-5 h-5 text-purple-600" /> :
                   activityItem.type === 'behavior' ? <Flag className="w-5 h-5 text-red-600" /> :
                   <LogOut className="w-5 h-5 text-orange-600" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-700">
                    {activityItem.type === 'attendance' ? t('activity.attendanceRecorded') : 
                     activityItem.type === 'behavior' ? t('activity.behaviorIncident') : 
                     t('activity.exitRequest')}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activityItem.student || t('activity.student')} - {new Date(activityItem.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Role-specific message */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            {role === 'principal' || role === 'vice_principal' ? (
              <BarChart3 className="w-6 h-6 text-purple-600" />
            ) : (
              <Users className="w-6 h-6 text-purple-600" />
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 mb-1">
              {role === 'principal' || role === 'vice_principal' 
                ? t('messages.principalDashboard')
                : t('messages.teacherDashboard')}
            </h3>
            <p className="text-sm text-slate-600">
              {role === 'principal' || role === 'vice_principal'
                ? t('messages.principalAccess')
                : t('messages.teacherAccess')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Subtitle based on role
  const getSubtitle = () => {
    if (role === 'principal' || role === 'vice_principal') {
      return `${stats?.totalStudents || 0} students, ${stats?.attendanceRate || 0}% attendance rate`;
    }
    return `${stats?.classesToday || 0} classes today, ${stats?.studentsMarked || 0} students marked`;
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
