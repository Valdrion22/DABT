/**
 * Unified Dashboard Client Component
 * 
 * Shows different content based on user role
 * All roles use the same component with role-specific UI
 * 
 * @version 3.1.0 - Optimized with dynamic imports and code splitting
 */

'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import { useTranslation } from '@/lib/i18n';
import { UnifiedDashboardShell } from '@/components/layout/unified-dashboard-shell';

import { ErrorBoundary } from '@/lib/error-handling/error-boundary';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';
import DashboardLoading from './loading';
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
import { HallwayScannerModal } from '@/features/scanner/components/hallway-scanner-modal';

// Dynamic imports for heavy components - reduces initial bundle size
const ScheduleSection = dynamic(
  () => import('@/components/teacher/schedule-section').then(mod => ({ default: mod.ScheduleSection })),
  {
    loading: () => <div className="animate-pulse p-6 bg-white rounded-2xl h-64" />,
    ssr: false,
  }
);

const StudentAffairsDashboard = dynamic(
  () => import('@/app/dashboard/student-affairs/student-affairs-client').then(mod => ({ default: mod.StudentAffairsDashboard })),
  {
    loading: () => <div className="animate-pulse p-6 bg-white rounded-2xl h-64" />,
    ssr: false,
  }
);

interface DashboardClientProps {
  role: string;
  userName: string;
  userNameAr?: string;
  initialStats: any;
  initialActivity: any[];
  schoolId: string;
}

export function DashboardClient({
  role,
  userName,
  userNameAr,
  initialStats,
  initialActivity,
  schoolId,
}: DashboardClientProps) {
  const router = useRouter();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const { t, language } = useTranslation();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showHallwayScanner, setShowHallwayScanner] = useState(false);

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H6',location:'src/app/dashboard/dashboard-client.tsx:mount',message:'Dashboard client mounted',data:{role,schoolId,hasSession:Boolean(session)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
  }, [role, schoolId, session]);
  
  // Enable unified realtime updates across ALL dashboards
  useUnifiedRealtime({
    schoolId,
    userId: session?.userId || '',
    role,
    onUpdate: (event) => {
      console.log('🔄 Dashboard real-time update:', event.table, event.eventType);
    },
  });
  
  // Get teacher ID from session for schedule
  // CRITICAL: For teachers, personId is set to authUser.id (UUID) which matches class_sessions.teacher_id
  // This is configured in parseUser() in src/lib/auth/parser.ts
  const teacherId = session?.personId;
  const userId = session?.userId || '';
  
  // Debug: Log session data to diagnose issues
  console.log('🔍 Dashboard Session:', {
    role,
    teacherId,
    userId: session?.userId,
    personId: session?.personId,
    schoolId,
    hasSession: !!session,
    today: new Date().toLocaleDateString(),
    dayOfWeek: new Date().getDay(),
    dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()],
    timestamp: new Date().toISOString()
  });
  
  // Define schedule item type
  interface ScheduleItem {
    id: string;
    period_number: number;
    period_name: string;
    start_time: string;
    end_time: string;
    subject: string;
    grade: string;
    section: string;
    room: string | null;
    attendance_taken: boolean;
    present_count: number;
    absent_count: number;
    late_count: number;
    total_students: number;
  }

  interface ScheduleData {
    schedule: ScheduleItem[];
    stats: {
      totalClasses: number;
      totalStudents: number;
      studentsMarked: number;
      attendanceRate: number;
    };
  }

  // OPTIMIZED: Fetch schedule data using optimized API (3 queries instead of 2N+1)
  const { data: scheduleData, isLoading: isLoadingSchedule, error: scheduleError } = useQuery<ScheduleData | null>({
    queryKey: ['teacher-schedule-optimized', teacherId, schoolId, new Date().toISOString().split('T')[0]],
    queryFn: async () => {
      if (!teacherId) {
        console.warn('⚠️ No teacherId, skipping schedule fetch');
        return null;
      }
      if (!schoolId) {
        console.error('❌ No schoolId! Cannot fetch schedule. User metadata is incomplete.');
        throw new Error('Missing school ID - please contact administrator');
      }
      
      console.log('📅 Fetching schedule via OPTIMIZED API:', { teacherId, schoolId });
      
      // Use optimized API endpoint that reduces queries from 2N+1 to 3
      const response = await fetch(`/api/teacher/schedule?teacherId=${teacherId}`);
      
      if (!response.ok) {
        throw new Error(`Schedule API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      console.log('✅ Schedule fetched successfully:', data.stats);
      
      return data as ScheduleData;
    },
    enabled: role === 'teacher' && !!teacherId && !!schoolId,
    // OPTIMIZED: Longer stale time since realtime updates handle changes
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: false, // No polling - realtime handles updates
    refetchOnWindowFocus: false, // Don't refetch on tab focus
    retry: 2,
  });
  
  // Debug: Log schedule query status
  console.log('📊 Schedule query status:', { 
    isLoadingSchedule, 
    hasData: !!scheduleData,
    scheduleDataKeys: scheduleData ? Object.keys(scheduleData) : [],
    scheduleLength: scheduleData?.schedule?.length,
    error: scheduleError?.message,
    enabled: role === 'teacher' && !!teacherId,
    queryKey: ['teacher-schedule', teacherId, schoolId]
  });
  
  // OPTIMIZED: Fetch total registered students with proper caching
  const { data: totalSchoolStudents } = useQuery({
    queryKey: ['school-total-students', schoolId],
    queryFn: async () => {
      if (!schoolId) return 0;
      // #region agent log
      fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H12',location:'src/app/dashboard/dashboard-client.tsx:totalSchoolStudents',message:'Direct browser Supabase students count query',data:{schoolId},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      const supabase = createClient();

      const { count } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('is_active', true);

      return count || 0;
    },
    enabled: !!schoolId,
    // OPTIMIZED: Student count rarely changes, cache for 1 hour
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
    refetchOnWindowFocus: false,
  });

  // OPTIMIZED: Fetch pending counts with proper caching
  const { data: pendingCounts } = useQuery({
    queryKey: ['dashboard-pending-counts', schoolId],
    queryFn: async () => {
      if (!schoolId) return { pendingExits: 0, pendingIncidents: 0 };
      // #region agent log
      fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H12',location:'src/app/dashboard/dashboard-client.tsx:pendingCounts',message:'Direct browser Supabase pending counts query',data:{schoolId},timestamp:Date.now()})}).catch(()=>{});
      // #endregion

      const supabase = createClient();

      try {
        // Use Promise.all for parallel execution (2 queries instead of sequential)
        const [exitsResult, incidentsResult] = await Promise.all([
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
        ]);

        return {
          pendingExits: exitsResult?.count || 0,
          pendingIncidents: incidentsResult?.count || 0,
        };
      } catch (error) {
        console.error('Failed to fetch pending counts:', error);
        return { pendingExits: 0, pendingIncidents: 0 };
      }
    },
    enabled: !!schoolId,
    // OPTIMIZED: Cache for 2 minutes, realtime updates will invalidate
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: false, // No polling - realtime handles updates
    refetchOnWindowFocus: false,
  });

  // Compute stats directly from schedule data (no race condition)
  const stats = useMemo(() => {
    const base = {
      ...initialStats,
      pendingExits: pendingCounts?.pendingExits || 0,
      pendingIncidents: pendingCounts?.pendingIncidents || 0,
      needsAttention: pendingCounts?.pendingIncidents || 0,
    };

    // For teachers, use schedule data if available
    if (role === 'teacher' && scheduleData?.schedule && Array.isArray(scheduleData.schedule)) {
      const schedule = scheduleData.schedule;
      
      console.log('📊 Computing stats from schedule:', {
        scheduleLength: schedule.length,
        scheduleData: scheduleData,
        firstClass: schedule[0]
      });
      
      let totalStudents = 0;
      let studentsMarked = 0;

      schedule.forEach((cls: any) => {
        const classTotal = cls.total_students || 0;
        totalStudents += classTotal;
        
        if (cls.attendance_taken) {
          const marked = (cls.present_count || 0) + (cls.absent_count || 0) + (cls.late_count || 0);
          studentsMarked += marked;
          console.log('  Class:', cls.subject, cls.grade + cls.section, '- Total:', classTotal, 'Marked:', marked);
        }
      });

      const attendanceRate = totalStudents > 0 ? Math.round((studentsMarked / totalStudents) * 100) : 0;

      console.log('📊 Dashboard Stats (computed):', {
        scheduleLength: schedule.length,
        totalStudents,
        studentsMarked,
        attendanceRate,
        classesToday: schedule.length,
      });

      // Use totalSchoolStudents as fallback for totalStudents when schedule-based count is 0
      const effectiveTotal = totalStudents > 0 ? totalStudents : (totalSchoolStudents || 0);

      return {
        ...base,
        attendanceRate: effectiveTotal > 0 ? Math.round((studentsMarked / effectiveTotal) * 100) : 0,
        studentsMarked,
        totalStudents: effectiveTotal,
        classesToday: schedule.length,
        needsAttention: pendingCounts?.pendingIncidents || 0,
      };
    }

    // For teachers without schedule data, try to use stats from API response
    if (role === 'teacher' && scheduleData?.stats) {
      const effectiveTotal = scheduleData.stats.totalStudents || totalSchoolStudents || 0;
      return {
        ...base,
        attendanceRate: Math.round(scheduleData.stats.attendanceRate || 0),
        studentsMarked: scheduleData.stats.studentsMarked || 0,
        totalStudents: effectiveTotal,
        classesToday: scheduleData.stats.totalClasses || 0,
        needsAttention: pendingCounts?.pendingIncidents || 0,
      };
    }

    // Fallback: still show total students even if no schedule for today
    if (role === 'teacher' && totalSchoolStudents) {
      return {
        ...base,
        totalStudents: totalSchoolStudents,
        needsAttention: pendingCounts?.pendingIncidents || 0,
      };
    }

    return base;
  }, [initialStats, scheduleData, pendingCounts, role, isLoadingSchedule, totalSchoolStudents]);
  
  // OPTIMIZED: Recent activity query with proper caching
  const { data: activity = initialActivity } = useQuery({
    queryKey: ['dashboard-activity', schoolId],
    queryFn: async () => {
      if (!schoolId) return initialActivity;
      // #region agent log
      fetch('http://127.0.0.1:7568/ingest/2b69e655-1d2d-4299-82d1-a82085815a2d',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'26ea41'},body:JSON.stringify({sessionId:'26ea41',runId:'baseline',hypothesisId:'H12',location:'src/app/dashboard/dashboard-client.tsx:activity',message:'Direct browser Supabase activity query',data:{schoolId},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      try {
        // OPTIMIZED: Only select needed fields, limit to 5 records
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
    // OPTIMIZED: Cache for 5 minutes, realtime updates will invalidate
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: false, // No polling - realtime handles updates
    refetchOnWindowFocus: false,
    retry: 2,
  });

  // Manual refresh function (must be called before any conditional returns)
  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher-schedule-optimized'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-pending-counts'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-activity'] }),
      ]);
      router.refresh();
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, queryClient, router]);
  
  // Redirect to role-specific dashboards
  React.useEffect(() => {
    if (role === 'attendance_officer') {
      router.push('/dashboard/absences');
    }
    if (role === 'principal' || role === 'vice_principal') {
      router.push('/dashboard/principal');
    }
  }, [role, router]);

  // Student Affairs - render inline at /dashboard
  if (role === 'student_affairs') {
    return (
      <StudentAffairsDashboard
        userName={userName}
        userNameAr={userNameAr}
        schoolId={schoolId}
        userId={userId}
        role={role}
      />
    );
  }

  // All roles use unified dashboard now
  // Teachers use the unified dashboard (not a separate component)

  // Generate time-based greeting (separate for EN/AR so shell can pick)
  const getGreetingEn = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getGreetingAr = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح الخير';
    return 'مساء الخير';
  };

  const greetingEn = getGreetingEn();
  const greetingAr = getGreetingAr();
  const displayNameAr = userNameAr || userName;

  // Role-specific quick actions
  const getQuickActions = () => {
    const commonActions = [
      {
        id: 'attendance',
        label: t.attendance.markAttendance,
        labelAr: t.attendance.markAttendance,
        icon: QrCode,
        color: '#7C3AED',
        bgColor: '#F3E8FF',
        onClick: () => router.push('/dashboard/attendance/scanner'),
      },
      {
        id: 'exits',
        label: t.exits.title,
        labelAr: t.exits.title,
        icon: LogOut,
        color: '#F97316',
        bgColor: '#FFEDD5',
        onClick: () => router.push('/dashboard/exits'),
        badge: stats?.pendingExits || 0,
      },
      {
        id: 'behavior',
        label: t.behavior.title,
        labelAr: t.behavior.title,
        icon: Flag,
        color: '#EF4444',
        bgColor: '#FEE2E2',
        onClick: () => router.push('/dashboard/behavior'),
        badge: stats?.pendingIncidents || 0,
      },
      {
        id: 'students',
        label: t.students.title,
        labelAr: t.students.title,
        icon: Users,
        color: '#22C55E',
        bgColor: '#DCFCE7',
        onClick: () => router.push('/dashboard/students'),
      },
      {
        id: 'search',
        label: t.nav.findStudent,
        labelAr: t.nav.findStudent,
        icon: Search,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        onClick: () => router.push('/dashboard/find-student'),
      },
      {
        id: 'reports',
        label: t.dashboard.reports,
        labelAr: t.dashboard.reports,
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
          label: t.dashboard.analytics,
          labelAr: t.dashboard.analytics,
          icon: BarChart3,
          color: '#06B6D4',
          bgColor: '#CFFAFE',
          onClick: () => router.push('/dashboard/analytics'),
        },
        {
          id: 'settings',
          label: t.settings.title,
          labelAr: t.settings.title,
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
          label: t.students.title,
          labelAr: t.students.title,
          value: stats?.totalStudents || 0,
          icon: Users,
          color: '#7C3AED',
        },
        {
          label: t.stats.attendanceRate,
          labelAr: t.stats.attendanceRate,
          value: `${stats?.attendanceRate || 0}%`,
          icon: TrendingUp,
          color: '#10B981',
        },
        {
          label: t.principal.activeExits,
          labelAr: t.principal.activeExits,
          value: stats?.activeExits || 0,
          icon: LogOut,
          color: '#F97316',
        },
        {
          label: t.stats.incidentsToday,
          labelAr: t.stats.incidentsToday,
          value: stats?.incidentsToday || 0,
          icon: AlertTriangle,
          color: '#EF4444',
        },
      ];
    }

    // Teacher metrics
    return [
      {
        label: t.stats.attendanceRate,
        labelAr: t.stats.attendanceRate,
        value: `${stats?.attendanceRate || 0}%`,
        icon: TrendingUp,
        color: '#10B981',
      },
      {
        label: t.stats.studentsMarked,
        labelAr: t.stats.studentsMarked,
        value: `${stats?.studentsMarked || 0}/${stats?.totalStudents || 0}`,
        icon: Users,
        color: '#3B82F6',
      },
      {
        label: t.stats.classesToday,
        labelAr: t.stats.classesToday,
        value: stats?.classesToday || 0,
        icon: Calendar,
        color: '#22C55E',
      },
      {
        label: t.stats.needsAttention,
        labelAr: t.stats.needsAttention,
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
      
      {/* Error Loading Schedule */}
      {role === 'teacher' && scheduleError && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-red-900 mb-2">
                {t.teacher.errorLoadingSchedule}
              </h3>
              <p className="text-sm text-red-800 mb-3">
                {language === 'ar' 
                  ? 'فشل تحميل جدولك الدراسي. يرجى المحاولة مرة أخرى أو الاتصال بالدعم الفني.'
                  : 'Failed to load your schedule. Please try again or contact technical support.'}
              </p>
              <p className="text-xs text-red-700 font-mono bg-red-100 p-2 rounded">
                {scheduleError instanceof Error ? scheduleError.message : 'Unknown error'}
              </p>
              <button
                onClick={handleRefresh}
                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                {language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Missing Teacher ID Warning */}
      {role === 'teacher' && !teacherId && (
        <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-8 h-8 text-orange-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-orange-900 mb-2">
                {language === 'ar' ? 'معلومات الحساب غير مكتملة' : 'Account Information Incomplete'}
              </h3>
              <p className="text-sm text-orange-800 mb-3">
                {language === 'ar' 
                  ? 'حسابك لا يحتوي على معرف المعلم المطلوب. يرجى الاتصال بالإدارة لتحديث معلومات حسابك.'
                  : 'Your account is missing required teacher information. Please contact administration to update your account.'}
              </p>
              <p className="text-xs text-orange-700">
                {language === 'ar' ? 'رمز الخطأ: MISSING_TEACHER_ID' : 'Error Code: MISSING_TEACHER_ID'}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Recent Activity */}
      <section className="bg-white rounded-[22px] shadow-sm p-4 md:p-6 w-full overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-700">{t.stats.recentActivity}</h2>
          <Bell className="w-5 h-5 text-slate-400" />
        </div>
        <div className="space-y-3">
          {activity.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p>{t.stats.noRecentActivity}</p>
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
                    {activityItem.type === 'attendance' ? t.attendance.title : 
                     activityItem.type === 'behavior' ? t.behavior.title : 
                     t.exits.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activityItem.student || t.roles.student} - {new Date(String(activityItem.timestamp)).toLocaleTimeString()}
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
                ? t.principal.principalDashboard
                : language === 'ar' ? 'لوحة تحكم المعلم' : 'Teacher Dashboard'}
            </h3>
            <p className="text-sm text-slate-600">
              {role === 'principal' || role === 'vice_principal'
                ? t.principal.principalAccess
                : language === 'ar' ? 'إدارة حصصك والحضور وسلوك الطلاب' : 'Manage your classes, attendance, and student behavior'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Subtitle based on role — always provide both languages
  const getSubtitleEn = useMemo(() => {
    if (role === 'principal' || role === 'vice_principal') {
      return `${stats?.totalStudents || 0} students, ${stats?.attendanceRate || 0}% attendance rate`;
    }
    return `${stats?.classesToday || 0} classes today, ${stats?.totalStudents || 0} students registered`;
  }, [role, stats]);

  const getSubtitleAr = useMemo(() => {
    if (role === 'principal' || role === 'vice_principal') {
      return `${stats?.totalStudents || 0} طالب، ${stats?.attendanceRate || 0}٪ نسبة الحضور`;
    }
    return `${stats?.classesToday || 0} حصص اليوم، ${stats?.totalStudents || 0} طالب مسجل`;
  }, [role, stats]);

  return (
    <ErrorBoundary>
      <UnifiedDashboardShell
        greeting={`${greetingEn}, ${userName}!`}
        greetingAr={`${greetingAr}، ${displayNameAr}!`}
        subtitle={getSubtitleEn}
        subtitleAr={getSubtitleAr}
        heroMetrics={heroMetrics}
        quickActions={quickActions}
        onRefresh={handleRefresh}
        onSettings={() => router.push('/dashboard/settings')}
      >
        {mainContent}
      </UnifiedDashboardShell>
      
      {/* Floating Hallway QR Scanner Button - Teachers only */}
      {role === 'teacher' && (
        <>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowHallwayScanner(true)}
            className="fixed bottom-24 right-6 z-40 w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 shadow-2xl flex items-center justify-center hover:shadow-purple-500/50 transition-shadow"
            title="Scan Student QR"
          >
            <QrCode className="w-8 h-8 text-white" />
          </motion.button>
          
          <HallwayScannerModal
            isOpen={showHallwayScanner}
            onClose={() => setShowHallwayScanner(false)}
            schoolId={schoolId}
          />
        </>
      )}
    </ErrorBoundary>
  );
}

