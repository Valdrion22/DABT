/**
 * Teacher Dashboard Content
 * 
 * Completely rewritten with:
 * - Real Supabase data (no fake data)
 * - Beautiful empty states with animations
 * - Extensible architecture for new features
 * - Optimized for both teachers and principals
 * - React Query for caching and real-time updates
 * 
 * @version 3.0.0
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  Clock,
  TrendingUp,
  Users,
  RefreshCw,
  QrCode,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface ScanSession {
  present_count: number;
  absent_count: number;
  late_count: number;
  total_students: number;
  status: string;
  grade: string;
  section: string;
  period_number: number;
}

interface ScheduleClass {
  id: number;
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
  status: 'past' | 'current' | 'upcoming';
}

// ─── EMPTY STATE COMPONENT ───────────────────────────────────────────────────

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="relative mb-6"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full blur-2xl opacity-50 animate-pulse" />
        <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
          <Icon className="w-12 h-12 text-purple-400" />
        </div>
      </motion.div>
      
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-xl font-bold text-slate-700 mb-2"
      >
        {title}
      </motion.h3>
      
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-slate-500 max-w-md mb-6"
      >
        {description}
      </motion.p>
      
      {action && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={action.onClick}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2"
        >
          {action.label}
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      )}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LOADING SKELETON - Professional Duolingo-style loading state
// ═══════════════════════════════════════════════════════════════════════════

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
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
            <div className="space-y-2">
              <div className="h-2 w-full bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-full overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </div>
              <div className="flex justify-between">
                <div className="h-3 w-12 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                </div>
                <div className="h-3 w-12 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Schedule Card */}
      <div className="bg-white rounded-[22px] border border-slate-200 p-8 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div className="h-7 w-48 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-xl overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
          </div>
          <div className="h-6 w-32 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
          </div>
        </div>

        {/* Schedule Items */}
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex items-center gap-5 p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-50/30 border border-slate-100"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* Time badge */}
              <div className="w-16 h-16 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-xl flex-shrink-0 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </div>

              {/* Content */}
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-40 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                </div>
                <div className="h-4 w-48 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                </div>
              </div>

              {/* Action button */}
              <div className="w-28 h-11 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export function TeacherDashboardContent() {
  const { session } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const teacherId = session?.personId;
  const schoolId = session?.schoolId;

  // ─── FETCH TEACHER STATS ─────────────────────────────────────────────────

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['teacher-stats', teacherId, schoolId],
    queryFn: async () => {
      if (!teacherId || !schoolId) return null;
      
      const supabase = createClient();
      const today = new Date().toISOString().split('T')[0];
      
      // Get teacher's classes
      const { data: classes } = await supabase
        .from('class_sessions')
        .select('id, grade, section, subject')
        .eq('teacher_id', teacherId)
        .eq('is_active', true);
      
      if (!classes || classes.length === 0) {
        return {
          attendance_rate: 0,
          students_marked: 0,
          total_students: 0,
          classes_today: 0,
          classes_completed: 0,
          needs_attention: 0,
        };
      }
      
      // Get today's scan sessions
      const { data: scanSessions } = await supabase
        .from('scan_sessions')
        .select('*')
        .eq('teacher_id', teacherId)
        .eq('session_date', today);
      
      const typedSessions = (scanSessions || []) as unknown as ScanSession[];
      const studentsMarked = typedSessions.reduce((sum, s) => sum + (s.present_count || 0) + (s.absent_count || 0) + (s.late_count || 0), 0);
      const totalStudents = typedSessions.reduce((sum, s) => sum + (s.total_students || 0), 0);
      const attendanceRate = totalStudents > 0 ? (studentsMarked / totalStudents) * 100 : 0;
      
      return {
        attendance_rate: attendanceRate,
        students_marked: studentsMarked,
        total_students: totalStudents,
        classes_today: classes.length,
        classes_completed: typedSessions.filter(s => s.status === 'completed').length,
        needs_attention: totalStudents - studentsMarked,
      };
    },
    enabled: !!teacherId && !!schoolId,
    staleTime: 30000,
    refetchInterval: 60000,
  });

  // ─── FETCH TEACHER SCHEDULE ──────────────────────────────────────────────

  const { data: schedule = [], isLoading: scheduleLoading } = useQuery({
    queryKey: ['teacher-schedule', teacherId, schoolId],
    queryFn: async () => {
      if (!teacherId || !schoolId) return [];
      
      const supabase = createClient();
      const now = new Date();
      const dayOfWeek = now.getDay();
      const currentTime = now.toTimeString().split(' ')[0];
      const today = now.toISOString().split('T')[0];
      
      // Get teacher's class sessions for today
      const { data: classSessions } = await supabase
        .from('class_sessions')
        .select(`
          id,
          subject,
          grade,
          section,
          room,
          period_id,
          schedule_templates!inner (
            id,
            period_number,
            period_name,
            start_time,
            end_time
          )
        `)
        .eq('teacher_id', teacherId)
        .eq('day_of_week', dayOfWeek)
        .eq('is_active', true)
        .order('schedule_templates(period_number)', { ascending: true });
      
      if (!classSessions || classSessions.length === 0) return [];
      
      // Get attendance sessions for today
      const { data: scanSessions } = await supabase
        .from('scan_sessions')
        .select('*')
        .eq('teacher_id', teacherId)
        .eq('session_date', today);
      
      const typedSessions = (scanSessions || []) as unknown as ScanSession[];
      
      // Map to schedule format
      return classSessions.map((session: any) => {
        const template = session.schedule_templates;
        const scanSession = typedSessions.find(
          (scan) =>
            scan.grade === session.grade &&
            scan.section === session.section &&
            scan.period_number === template.period_number
        );
        
        // Determine status
        let status: 'past' | 'current' | 'upcoming' = 'upcoming';
        if (currentTime >= template.end_time) {
          status = 'past';
        } else if (currentTime >= template.start_time && currentTime < template.end_time) {
          status = 'current';
        }
        
        return {
          id: session.id,
          period_number: template.period_number,
          period_name: template.period_name,
          start_time: template.start_time,
          end_time: template.end_time,
          subject: session.subject,
          grade: session.grade,
          section: session.section,
          room: session.room,
          attendance_taken: !!scanSession,
          present_count: scanSession?.present_count || 0,
          absent_count: scanSession?.absent_count || 0,
          late_count: scanSession?.late_count || 0,
          total_students: scanSession?.total_students || 0,
          status,
        };
      });
    },
    enabled: !!teacherId && !!schoolId,
    staleTime: 30000,
    refetchInterval: 60000,
  });

  // ─── MANUAL REFRESH ──────────────────────────────────────────────────────

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher-schedule'] }),
      ]);
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, queryClient]);

  // ─── RENDER ──────────────────────────────────────────────────────────────

  if (statsLoading || scheduleLoading) {
    return <LoadingSkeleton />;
  }

  const currentClass = schedule.find(c => c.status === 'current');
  const upcomingClasses = schedule.filter(c => c.status === 'upcoming');
  const needsAttention = schedule.filter(c => (c.status === 'past' || c.status === 'current') && !c.attendance_taken);

  return (
    <div className="space-y-8">
      {/* HEADER WITH REFRESH */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome</h1>
          <p className="text-sm text-slate-500 mt-1">Your teaching dashboard</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="p-3 rounded-xl bg-white border border-slate-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300 disabled:opacity-50"
        >
          <RefreshCw className={cn("w-5 h-5 text-slate-600", isRefreshing && "animate-spin")} />
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="group relative overflow-hidden p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Attendance Rate
            </h3>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-violet-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-violet-600">
              {stats?.attendance_rate.toFixed(1) || '0.0'}%
            </span>
          </div>
          <p className="text-xs font-semibold text-emerald-600">
            On track
          </p>
        </motion.article>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="group relative overflow-hidden p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {'Students Marked'}
            </h3>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-blue-600">
              {stats?.students_marked || 0}
            </span>
            <span className="text-xl font-semibold text-slate-400">
              / {stats?.total_students || 0}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {(stats?.total_students || 0) - (stats?.students_marked || 0)} {'pending'}
          </p>
        </motion.article>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="group relative overflow-hidden p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {'Classes Today'}
            </h3>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-emerald-600">
              {stats?.classes_today || 0}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500">
            {stats?.classes_completed || 0} {'completed'}
          </p>
        </motion.article>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="group relative overflow-hidden p-6 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {'Needs Attention'}
            </h3>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-amber-600">
              {stats?.needs_attention || 0}
            </span>
          </div>
          <p className="text-xs font-semibold text-rose-600">
            {needsAttention.length} {'classes need attendance'}
          </p>
        </motion.article>
      </div>

      {/* CURRENT CLASS CARD */}
      <AnimatePresence mode="wait">
        {currentClass ? (
          <motion.div
            key="current-class"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 p-6 text-white shadow-xl"
          >
            {/* Decorative elements */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>

            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider opacity-90">
                      {'Current Class'}
                    </span>
                  </div>
                  <h4 className="text-xl font-bold mb-1" dir="rtl">
                    {currentClass.subject} - {'Grade'} {currentClass.grade}{currentClass.section}
                  </h4>
                  <p className="text-sm text-purple-100 font-medium">
                    {currentClass.start_time.slice(0, 5)} - {currentClass.end_time.slice(0, 5)}
                    {currentClass.room && ` • ${'Room'} ${currentClass.room}`}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="px-3 py-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                    <p className="text-sm font-bold">
                      {currentClass.present_count + currentClass.absent_count + currentClass.late_count}/{currentClass.total_students}
                    </p>
                  </div>
                  {!currentClass.attendance_taken && (
                    <p className="text-xs text-purple-100">{'Not marked'}</p>
                  )}
                </div>
              </div>

              {!currentClass.attendance_taken && (
                <button
                  onClick={() => router.push('/dashboard/scanner')}
                  className="w-full py-3 px-4 bg-white hover:bg-white/95 text-purple-600 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg group"
                >
                  <QrCode className="w-5 h-5" />
                  <span>{'Take Attendance'}</span>
                </button>
              )}
            </div>
          </motion.div>
        ) : schedule.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title={'No Classes Today'}
            description={'You have no scheduled classes for today. Enjoy your day!'}
          />
        ) : (
          <EmptyState
            icon={Clock}
            title={'No Current Class'}
            description={'No class is currently in session. Check your upcoming schedule below.'}
          />
        )}
      </AnimatePresence>

      {/* UPCOMING CLASSES */}
      {upcomingClasses.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-bold text-slate-900">{'Upcoming Classes'}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingClasses.slice(0, 3).map((cls, idx) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="p-5 bg-white rounded-xl border border-slate-200 hover:border-purple-300 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900" dir="rtl">
                      {cls.subject}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {'Grade'} {cls.grade}{cls.section}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-lg">
                    {cls.start_time.slice(0, 5)}
                  </span>
                </div>
                {cls.room && (
                  <p className="text-xs text-slate-400">
                    {'Room'} {cls.room}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* NEEDS ATTENTION */}
      {needsAttention.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">{'Needs Attention'}</h2>
          </div>

          <div className="space-y-3">
            {needsAttention.map((cls) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-amber-900" dir="rtl">
                    {cls.subject} - {'Grade'} {cls.grade}{cls.section}
                  </p>
                  <p className="text-xs text-amber-600 mt-1">
                    {cls.start_time.slice(0, 5)} - {cls.end_time.slice(0, 5)}
                  </p>
                </div>
                <button
                  onClick={() => router.push('/dashboard/scanner')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  {'Mark Now'}
                </button>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
