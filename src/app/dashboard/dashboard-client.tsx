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
import { executeBatchQueries } from '@/lib/api/query-optimizer';
import { ErrorBoundary } from '@/lib/error-handling/error-boundary';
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
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Get teacher ID from session for schedule
  const teacherId = session?.personId;
  
  // Use React Query for real-time stats with SSR data
  const { data: stats = initialStats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['dashboard-stats', schoolId, role],
    queryFn: async () => {
      if (!schoolId) return initialStats;
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      try {
        // OPTIMIZED: Batch all queries in parallel
        const [studentsResult, exitsResult, incidentsResult, scanSessionsResult] = await Promise.all([
          supabase
            .from('students')
            .select('id', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('is_active', true),
          supabase
            .from('exit_requests')
            .select('id', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('status', 'pending'),
          supabase
            .from('behavior_incidents')
            .select('id', { count: 'exact', head: true })
            .eq('school_id', schoolId)
            .eq('resolution_status', 'pending'),
          role === 'teacher' && teacherId
            ? supabase
                .from('scan_sessions')
                .select('present_count, absent_count, late_count, total_students')
                .eq('teacher_id', teacherId)
                .eq('session_date', today)
            : Promise.resolve({ data: null, error: null })
        ]);
        
        // Process results
        let attendanceRate = 0;
        let studentsMarked = 0;
        let totalStudents = 0;
        
        if (scanSessionsResult?.data) {
          const sessions = scanSessionsResult.data as any[];
          studentsMarked = sessions.reduce((sum, s) => sum + (s.present_count || 0) + (s.absent_count || 0) + (s.late_count || 0), 0);
          totalStudents = sessions.reduce((sum, s) => sum + (s.total_students || 0), 0);
          attendanceRate = totalStudents > 0 ? Math.round((studentsMarked / totalStudents) * 100) : 0;
        }
        
        return {
          totalStudents: studentsResult?.count || 0,
          pendingExits: exitsResult?.count || 0,
          pendingIncidents: incidentsResult?.count || 0,
          attendanceRate,
          studentsMarked,
          classesToday: 0,
          needsAttention: incidentsResult?.count || 0,
        };
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
        // Return initial stats on error
        return initialStats;
      }
    },
    enabled: !!schoolId,
    initialData: initialStats,
    staleTime: PERFORMANCE_BUDGETS.STALE_TIME,
    gcTime: PERFORMANCE_BUDGETS.GC_TIME,
    refetchInterval: 60000, // Auto-refresh every minute
  });
  
  // Recent activity query - optimized (must be called before any conditional returns)
  const { data: activity = initialActivity, error: activityError } = useQuery({
    queryKey: ['dashboard-activity', schoolId],
    queryFn: async () => {
      if (!schoolId) return initialActivity;
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      try {
        // Optimized query: only select needed fields
        const { data: recentExits, error } = await supabase
          .from('exit_requests')
          .select('id, created_at, students!inner(full_name_ar, full_name_en)')
          .eq('school_id', schoolId)
          .gte('created_at', `${today}T00:00:00`)
          .order('created_at', { ascending: false })
          .limit(5);
        
        if (error) throw error;
        
        return (recentExits || []).map((exit: any) => ({
          type: 'exit',
          student: exit.students?.full_name_en || exit.students?.full_name_ar || 'Student',
          timestamp: exit.created_at,
        }));
      } catch (error) {
        console.error('Failed to fetch activity:', error);
        return initialActivity;
      }
    },
    enabled: !!schoolId && role !== 'principal' && role !== 'vice_principal',
    initialData: initialActivity,
    staleTime: PERFORMANCE_BUDGETS.STALE_TIME,
    retry: 2,
  });

  // Manual refresh function (must be called before any conditional returns)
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

  // Generate time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const greeting = getGreeting();

  // Role-specific quick actions
  const getQuickActions = () => {
    const commonActions = [
      {
        id: 'attendance',
        label: 'Take Attendance',
        labelAr: 'Take Attendance',
        icon: QrCode,
        color: '#7C3AED',
        bgColor: '#F3E8FF',
        onClick: () => router.push('/dashboard/scanner'),
      },
      {
        id: 'exits',
        label: 'Exit Requests',
        labelAr: 'Exit Requests',
        icon: LogOut,
        color: '#F97316',
        bgColor: '#FFEDD5',
        onClick: () => router.push('/dashboard/exits'),
        badge: stats?.pendingExits || 0,
      },
      {
        id: 'behavior',
        label: 'Behavior',
        labelAr: 'Behavior',
        icon: Flag,
        color: '#EF4444',
        bgColor: '#FEE2E2',
        onClick: () => router.push('/dashboard/behavior'),
        badge: stats?.pendingIncidents || 0,
      },
      {
        id: 'students',
        label: 'Students',
        labelAr: 'Students',
        icon: Users,
        color: '#22C55E',
        bgColor: '#DCFCE7',
        onClick: () => router.push('/dashboard/students'),
      },
      {
        id: 'search',
        label: 'Find Student',
        labelAr: 'Find Student',
        icon: Search,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        onClick: () => router.push('/dashboard/find-student'),
      },
      {
        id: 'reports',
        label: 'Reports',
        labelAr: 'Reports',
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
          label: 'Analytics',
          labelAr: 'Analytics',
          icon: BarChart3,
          color: '#06B6D4',
          bgColor: '#CFFAFE',
          onClick: () => router.push('/dashboard/analytics'),
        },
        {
          id: 'settings',
          label: 'Settings',
          labelAr: 'Settings',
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
          label: 'Students',
          labelAr: 'Students',
          value: stats?.totalStudents || 0,
          icon: Users,
          color: '#7C3AED',
        },
        {
          label: 'Attendance Rate',
          labelAr: 'Attendance Rate',
          value: `${stats?.attendanceRate || 0}%`,
          icon: TrendingUp,
          color: '#10B981',
        },
        {
          label: 'Active Exits',
          labelAr: 'Active Exits',
          value: stats?.activeExits || 0,
          icon: LogOut,
          color: '#F97316',
        },
        {
          label: 'Incidents Today',
          labelAr: 'Incidents Today',
          value: stats?.incidentsToday || 0,
          icon: AlertTriangle,
          color: '#EF4444',
        },
      ];
    }

    // Teacher metrics
    return [
      {
        label: 'Attendance Rate',
        labelAr: 'Attendance Rate',
        value: `${stats?.attendanceRate || 0}%`,
        icon: TrendingUp,
        color: '#10B981',
      },
      {
        label: 'Students Marked',
        labelAr: 'Students Marked',
        value: `${stats?.studentsMarked || 0}/${stats?.totalStudents || 0}`,
        icon: Users,
        color: '#3B82F6',
      },
      {
        label: 'Classes Today',
        labelAr: 'Classes Today',
        value: stats?.classesToday || 0,
        icon: Calendar,
        color: '#22C55E',
      },
      {
        label: 'Needs Attention',
        labelAr: 'Needs Attention',
        value: stats?.needsAttention || 0,
        icon: AlertTriangle,
        color: '#F59E0B',
      },
    ];
  };

  const metrics = getMetrics();

  // Hero Metrics
  const heroMetrics = (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full">
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 * index }}
          className="p-3 md:p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 min-w-0"
        >
          <div className="flex items-center justify-between mb-3">
            <metric.icon className="w-4 h-4 md:w-5 md:h-5 text-white" strokeWidth={2} />
          </div>
          <p className="text-2xl md:text-3xl font-bold text-white mb-1 truncate">{metric.value}</p>
          <p className="text-xs md:text-sm text-purple-200 truncate">{metric.label}</p>
        </motion.div>
      ))}
    </div>
  );

  // Main Content
  const mainContent = (
    <div className="w-full space-y-8 max-w-full overflow-hidden">
      {/* Teacher Schedule Section - Only for teachers */}
      {role === 'teacher' && teacherId && (
        <ScheduleSection teacherId={String(teacherId)} />
      )}

      {/* Professional loading skeleton - Duolingo-style polish */}
      {statsLoading ? (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 w-full">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-slate-50 via-white to-slate-50/50 rounded-[22px] p-6 border border-slate-200 shadow-sm"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* Value */}
              <div className="h-10 w-20 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-xl mb-3 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </div>
              
              {/* Label */}
              <div className="h-4 w-32 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg mb-4 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </div>
              
              {/* Progress bar */}
              <div className="h-2 w-full bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-full overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 w-full">
            {metrics.map((metric, index) => (
              <motion.article
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * index }}
                className="group relative overflow-hidden p-4 md:p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-500 min-w-0"
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 truncate">
                    {metric.label}
                  </h3>
                  <div
                    className="flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-[10px] transition-all duration-300 group-hover:scale-110 flex-shrink-0"
                    style={{ background: `${metric.color}20` }}
                  >
                    <metric.icon className="h-4 w-4 md:h-[18px] md:w-[18px]" style={{ color: metric.color }} strokeWidth={2.5} />
                  </div>
                </div>

                <div className="flex items-baseline gap-2 mb-4">
                  <span
                    className="text-3xl md:text-4xl font-bold leading-none tracking-tight tabular-nums truncate"
                    style={{ color: metric.color }}
                  >
                    {metric.value}
                  </span>
                </div>

                <p className="text-xs md:text-sm text-slate-600 truncate">
                  {role === 'principal' || role === 'vice_principal' ? 'School-wide' : 'Your classes'}
                </p>
              </motion.article>
            ))}
          </div>
        </>
      )}

      {/* Recent Activity */}
      <section className="bg-white rounded-[22px] shadow-sm p-4 md:p-6 w-full overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-700">{'Recent Activity'}</h2>
          <Bell className="w-5 h-5 text-slate-400" />
        </div>
        <div className="space-y-3">
          {initialActivity.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p>{'No recent activity'}</p>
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
                    {activityItem.type === 'attendance' ? 'Attendance recorded' : 
                     activityItem.type === 'behavior' ? 'Behavior incident' : 
                     'Exit request'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activityItem.student || 'Student'} - {new Date(activityItem.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Role-specific message */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-4 md:p-6 border border-purple-100 w-full overflow-hidden">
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
                ? 'Principal Dashboard'
                : 'Teacher Dashboard'}
            </h3>
            <p className="text-sm text-slate-600">
              {role === 'principal' || role === 'vice_principal'
                ? 'You have full access to all school data and reports'
                : 'Manage your classes, attendance, and student behavior'}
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
    <ErrorBoundary>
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
    </ErrorBoundary>
  );
}
