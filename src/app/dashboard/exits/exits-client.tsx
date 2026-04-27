'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/lib/error-handling/error-boundary';
import { useTranslation } from '@/lib/i18n';
import { ReturnButton } from '@/features/exits/components/return-button';
import { ActiveExitCard } from '@/features/exits/components/active-exit-card';
import { checkOverdueExitsClient } from '@/lib/exits/check-overdue';
import { escalateLateReturns } from '@/lib/exits/warning-escalation';
import { 
  Users, 
  QrCode, 
  Lock, 
  Bell, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Plus,
  ArrowRight,
  MapPin,
  TrendingUp,
  Activity,
  Shield,
  Zap,
  ChevronRight,
  Flag,
  Search,
  History
} from 'lucide-react';
import type { Database } from '@/lib/supabase/types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];
type Student = Database['public']['Tables']['students']['Row'];

interface ExitRecord {
  id: string;
  studentName: string;
  initials: string;
  destination: string;
  time: string;
  status: 'verified' | 'pending' | 'overdue' | 'in_transit';
  grade: number;
  section: string;
  overdueLevel?: 'yellow' | 'orange' | 'red' | 'none';
  requiresScanReturn?: boolean;
}

interface TransitDestination {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

// Destination mapping
const DESTINATION_MAP: Record<string, string> = {
  clinic: 'العيادة',
  office: 'مكتب الإدارة',
  library: 'المكتبة',
  lab: 'المختبر',
  sports: 'الملعب الرياضي',
  home: 'المنزل',
};

interface ExitsClientProps {
  exitRequests: ExitRequest[];
  students: Student[];
}

export function ExitsClient({ exitRequests: initialExitRequests, students: initialStudents }: ExitsClientProps) {
  const { t, isRTL } = useTranslation();
  const [exitRequests, setExitRequests] = useState<ExitRequest[]>(initialExitRequests);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLive, setIsLive] = useState(true);

  // Check overdue exits on mount + poll every 30 seconds (replaces Vercel cron)
  useEffect(() => {
    // Initial check
    checkOverdueExitsClient();
    escalateLateReturns();
    
    // Poll every 30 seconds while page is open
    const interval = setInterval(() => {
      checkOverdueExitsClient();
      escalateLateReturns();
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  // Real-time Supabase subscription for exit requests
  useEffect(() => {
    const supabase = createClient();
    
    // Subscribe to exit_requests changes
    const channel = supabase
      .channel('exit-requests-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exit_requests',
        },
        async (payload) => {
          
          if (payload.eventType === 'INSERT') {
            // Fetch the new exit with student data
            const { data } = await supabase
              .from('exit_requests')
              .select(`
                *,
                students (
                  id,
                  full_name_ar,
                  full_name_en,
                  grade,
                  section,
                  student_id_number
                )
              `)
              .eq('id', payload.new.id)
              .single();
            
            if (data) {
              setExitRequests((prev) => [data as any, ...prev]);
            }
          } else if (payload.eventType === 'UPDATE') {
            setExitRequests((prev) =>
              prev.map((exit) =>
                exit.id === payload.new.id ? { ...exit, ...payload.new } : exit
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setExitRequests((prev) => prev.filter((exit) => exit.id !== payload.old.id));
          }
        }
      )
      .subscribe((status) => {
        setIsLive(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayRequests = exitRequests.filter((req) => {
      const reqDate = new Date(String(req.requested_at));
      return reqDate >= today && reqDate < tomorrow;
    });

    const inTransit = todayRequests.filter((req) => req.status === 'approved').length;
    const pending = todayRequests.filter((req) => req.status === 'pending').length;
    const overdue = todayRequests.filter((req) => req.status === 'overdue').length;
    const returned = todayRequests.filter((req) => req.status === 'returned').length;

    // Group by destination
    const destinationCounts: Record<string, number> = {};
    todayRequests
      .filter((req) => req.status === 'approved')
      .forEach((req: any) => {
        const dest = DESTINATION_MAP[String(req.destination_id)] || req.destination_id;
        destinationCounts[dest] = (destinationCounts[dest] || 0) + 1;
      });

    return {
      inTransit,
      pending,
      overdue,
      returned,
      total: todayRequests.length,
      destinationCounts,
    };
  }, [exitRequests, currentTime]);

  const studentsInTransit = stats.inTransit;
  const transitPercentage = stats.total > 0 ? Math.round((stats.inTransit / stats.total) * 100) : 0;

  const transitDestinations: TransitDestination[] = useMemo(() => {
    const destinations = Object.entries(stats.destinationCounts).map(([name, count]) => ({
      name,
      count,
      percentage: stats.inTransit > 0 ? Math.round((count / stats.inTransit) * 100) : 0,
      color: 'bg-purple-500',
    }));

    // Sort by count descending
    return destinations.sort((a, b) => b.count - a.count).slice(0, 5);
  }, [stats]);

  const recentDepartures: ExitRecord[] = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return exitRequests
      .filter((req) => {
        const reqDate = new Date(String(req.requested_at));
        return reqDate >= today && reqDate < tomorrow && req.status !== 'cancelled';
      })
      .sort((a, b) => new Date(String(b.requested_at)).getTime() - new Date(String(a.requested_at)).getTime())
      .slice(0, 10)
      .map((req) => {
        const student = students.find((s) => String(s.id) === String(req.student_id));
        const nameParts = student?.full_name_ar?.split(' ') || ['غير', 'معروف'];
        const initials =
          nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);

        const requestTime = new Date(String(req.requested_at));
        const timeStr = requestTime.toLocaleTimeString('ar-SA', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        let status: 'verified' | 'pending' | 'overdue' | 'in_transit' = 'pending';
        if (req.status === 'returned') status = 'verified';
        else if (req.status === 'overdue') status = 'overdue';
        else if (req.status === 'approved') status = 'in_transit';

        return {
          id: req.id,
          studentName: student?.full_name_ar || 'غير معروف',
          initials,
          destination: DESTINATION_MAP[String(req.destination_id)] || req.destination_id || 'غير محدد',
          time: timeStr,
          status,
          grade: student?.grade || 0,
          section: student?.section || '',
          overdueLevel: (req as any).overdue_level || 'none',
          requiresScanReturn: (req as any).requires_scan_return ?? true,
        };
      });
  }, [exitRequests, students, currentTime]);

  return (
    <ErrorBoundary>
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
          {/* Hero Header - Match Attendance Premium Design */}
          <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 shadow-2xl shadow-purple-500/20">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" />
            </div>

            <div className="relative z-10 p-8 md:p-12">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                    <MapPin className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">
                      {isRTL ? 'إدارة الخروج' : 'Exit Management'}
                    </p>
                    <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">
                      {isRTL ? 'خروج الطلاب' : 'Student Exits'}
                    </h1>
                  </div>
                </div>

                {/* Live Clock */}
                <div className="hidden md:flex flex-col items-end gap-1">
                  <div className="text-3xl font-black text-white tabular-nums tracking-tight" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                    {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                  </div>
                  <div className="text-sm text-white/70 font-medium">
                    {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </div>
                </div>
              </div>

              <p className="text-white/90 text-lg mb-8 max-w-2xl">
                {isRTL ? 'تتبع آمن وفوري لخروج الطلاب ومراقبة سلامتهم والمساءلة.' : 'Secure, real-time exit tracking and monitoring for student safety and accountability.'}
              </p>

              {/* Primary Action Button - Match Attendance Style */}
              <button
                onClick={() => (window.location.href = '/dashboard/exits/new?step=0')}
                className="group relative overflow-hidden bg-white hover:bg-white text-purple-600 rounded-[24px] px-8 py-6 shadow-2xl hover:shadow-white/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
              >
                <div className="relative flex items-center gap-4">
                  <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/40 group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                    <Plus className="w-8 h-8 text-white" strokeWidth={2.5} />
                  </div>
                  <div className={`${isRTL ? 'text-right' : 'text-left'} flex-1`}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-2xl font-bold text-slate-900">
                        {isRTL ? 'إنشاء خروج جديد' : 'Create New Exit'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase">
                        {isRTL ? 'سريع' : 'QUICK'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      {isRTL ? 'إنشاء تصريح خروج بسرعة وأمان' : 'Create exit permit quickly and securely'}
                    </p>
                  </div>
                  <ChevronRight className={`w-6 h-6 text-purple-600 group-hover:translate-x-1 transition-transform duration-300 flex-shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Quick Stats - Match Attendance Layout */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'في الطريق' : 'In Transit'}</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{studentsInTransit}</div>
                  <div className="text-white/60 text-xs mt-1">{isRTL ? 'طالب' : 'students'}</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'مكتمل' : 'Completed'}</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{stats.returned}</div>
                  <div className="text-white/60 text-xs mt-1">{isRTL ? 'اليوم' : 'Today'}</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'معلق' : 'Pending'}</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{stats.pending}</div>
                  <div className="text-white/60 text-xs mt-1">{isRTL ? 'في الانتظار' : 'Awaiting'}</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{isRTL ? 'المعدل' : 'Rate'}</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{transitPercentage}%</div>
                  <div className="text-white/60 text-xs mt-1">{isRTL ? 'نشط' : 'Active'}</div>
                </div>
              </div>
            </div>
          </section>

        {/* Quick Actions - Teacher Navigation */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            onClick={() => (window.location.href = '/dashboard/scanner')}
            className="group relative overflow-hidden bg-white hover:bg-white border-2 border-slate-200 hover:border-purple-300 rounded-[24px] p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-all duration-300">
                <QrCode className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'مسح الحضور' : 'Attendance Scanner'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'أخذ الحضور' : 'Take attendance'}</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onClick={() => (window.location.href = '/dashboard/behavior/new?step=0')}
            className="group relative overflow-hidden bg-white hover:bg-white border-2 border-slate-200 hover:border-red-300 rounded-[24px] p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:scale-110 transition-all duration-300">
                <Flag className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'تسجيل سلوك' : 'Report Behavior'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'حادثة جديدة' : 'New incident'}</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            onClick={() => (window.location.href = '/dashboard/find-student')}
            className="group relative overflow-hidden bg-white hover:bg-white border-2 border-slate-200 hover:border-blue-300 rounded-[24px] p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-all duration-300">
                <Search className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'بحث عن طالب' : 'Find Student'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'بحث سريع' : 'Quick search'}</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            onClick={() => (window.location.href = '/dashboard/history')}
            className="group relative overflow-hidden bg-white hover:bg-white border-2 border-slate-200 hover:border-green-300 rounded-[24px] p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:scale-110 transition-all duration-300">
                <History className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{isRTL ? 'السجل' : 'History'}</h3>
                <p className="text-xs text-slate-600">{isRTL ? 'عرض السجلات' : 'View records'}</p>
              </div>
            </div>
          </motion.button>
        </section>

        {/* Active Exits - Live Countdown */}
        {recentDepartures.filter(r => r.status === 'in_transit' || r.status === 'overdue').length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-3xl bg-white border-2 border-slate-200 shadow-sm p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {isRTL ? 'الطلاب خارج الآن' : 'Students Out Now'}
                </h2>
                <p className="text-sm text-slate-600">
                  {isRTL ? 'مراقبة مباشرة' : 'Live monitoring'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentDepartures
                .filter(r => r.status === 'in_transit' || r.status === 'overdue')
                .map((record) => {
                  const student = students.find(s => String(s.id) === String(record.id));
                  const exit = exitRequests.find(e => e.id === record.id);
                  
                  if (!student || !exit) return null;

                  return (
                    <ActiveExitCard
                      key={record.id}
                      exit={{
                        id: exit.id,
                        student_id: exit.student_id,
                        destination_id: exit.destination_id || 'other',
                        requested_at: exit.requested_at,
                        expected_return_at: exit.expected_return_at || new Date().toISOString(),
                        requires_scan_return: record.requiresScanReturn,
                        status: exit.status
                      }}
                      student={{
                        id: student.id,
                        full_name_ar: student.full_name_ar || 'غير معروف',
                        full_name_en: student.full_name_en,
                        grade: student.grade,
                        section: student.section || ''
                      }}
                      isRTL={isRTL}
                    />
                  );
                })}
            </div>
          </motion.div>
        )}

        {/* Monitoring Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Monitoring Sidebar - Match Attendance Style */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm sticky top-24"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{isRTL ? 'ملخص اليوم' : "Today's Summary"}</h2>
                    <p className="text-sm text-slate-600">{isRTL ? 'نظرة عامة سريعة' : 'Quick overview'}</p>
                  </div>
                </div>
              </div>

              {/* Circular Progress */}
              <div className="flex items-center justify-center mb-8">
                <div className="relative">
                  <svg className="w-48 h-48 transform -rotate-90">
                    <circle
                      className="text-slate-100"
                      cx="96"
                      cy="96"
                      fill="transparent"
                      r="84"
                      stroke="currentColor"
                      strokeWidth="14"
                    />
                    <motion.circle
                      className="text-purple-600"
                      cx="96"
                      cy="96"
                      fill="transparent"
                      r="84"
                      stroke="currentColor"
                      strokeDasharray="528"
                      initial={{ strokeDashoffset: 528 }}
                      animate={{ strokeDashoffset: 528 - (528 * transitPercentage) / 100 }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: 'spring' }}
                      className="text-5xl font-bold text-slate-900"
                    >
                      {studentsInTransit}
                    </motion.div>
                    <div className="text-sm text-slate-500 font-semibold mt-1">{isRTL ? 'في الطريق' : 'in transit'}</div>
                    <div className="text-xs text-purple-600 font-bold mt-2 px-3 py-1 rounded-full bg-purple-50">
                      {transitPercentage}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Indicators */}
              <div className="space-y-3">
                {stats.pending > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-amber-50 border-2 border-amber-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-amber-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-amber-900">{t.behavior.pending}</div>
                        <div className="text-xs text-amber-600">{isRTL ? 'في انتظار الموافقة' : 'Awaiting approval'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-amber-600">{stats.pending}</div>
                  </motion.div>
                )}

                {stats.overdue > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-red-50 border-2 border-red-200 animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-red-900">{isRTL ? 'متأخر' : 'Overdue'}</div>
                        <div className="text-xs text-red-600">{isRTL ? 'يتطلب انتباه' : 'Requires attention'}</div>
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-red-600">{stats.overdue}</div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.2 }}
                  className="flex items-center justify-between p-4 rounded-2xl bg-green-50 border-2 border-green-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-green-900">Returned</div>
                      <div className="text-xs text-green-600">Completed today</div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-green-600">{stats.returned}</div>
                </motion.div>
              </div>

              {/* Destinations Breakdown */}
              {transitDestinations.length > 0 && (
                <div className="mt-6 pt-6 border-t-2 border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-purple-600" />
                    {isRTL ? 'الوجهات النشطة' : 'Active Destinations'}
                  </h3>
                  <div className="space-y-3">
                    {transitDestinations.map((dest, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.3 + index * 0.1 }}
                      >
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="text-slate-600 font-semibold">{dest.name}</span>
                          <span className="font-bold text-slate-900">{dest.count}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${dest.percentage}%` }}
                            transition={{ duration: 1, delay: 1.5 + index * 0.1 }}
                            className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Recent Departures Table - Match Attendance Style */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{isRTL ? 'المغادرات الأخيرة' : 'Recent Departures'}</h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="hidden md:block text-2xl font-black text-slate-400 tabular-nums" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                  {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-slate-100 bg-slate-50">
                    <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                      {t.behavior.student}
                    </th>
                    <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                      {t.exits.destination}
                    </th>
                    <th className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                      {t.behavior.time}
                    </th>
                    <th className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'} text-xs font-bold text-slate-600 uppercase tracking-wider`}>
                      {t.students.status}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence mode="popLayout">
                    {recentDepartures.length > 0 ? (
                      recentDepartures.map((record, index) => (
                        <motion.tr
                          key={record.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ delay: index * 0.03 }}
                          layout
                          className="hover:bg-purple-50/50 transition-colors cursor-pointer group"
                          onClick={() => (window.location.href = `/dashboard/exits/${record.id}`)}
                        >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center font-bold text-sm text-purple-700 group-hover:scale-110 transition-transform">
                              {record.initials}
                            </div>
                            <div>
                              <div className="font-semibold text-sm text-slate-900">{record.studentName}</div>
                              <div className="text-xs text-slate-500">
                                {isRTL ? 'الصف' : 'Grade'} {record.grade} • {record.section}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-700 font-medium">{record.destination}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-600 font-mono" dir="ltr">{record.time}</div>
                        </td>
                        <td className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'}`}>
                          <div className="flex items-center gap-2 justify-end">
                            {record.status === 'verified' && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 border-2 border-green-200 text-green-700 text-xs font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {t.principal.completed}
                              </span>
                            )}
                            {record.status === 'pending' && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-700 text-xs font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                {t.behavior.pending}
                              </span>
                            )}
                            {record.status === 'in_transit' && (
                              <>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 border-2 border-purple-200 text-purple-700 text-xs font-bold">
                                  <Activity className="w-3.5 h-3.5" />
                                  {isRTL ? 'في الطريق' : 'In Transit'}
                                </span>
                                <ReturnButton 
                                  exitId={record.id}
                                  studentName={record.studentName}
                                  requiresScan={record.requiresScanReturn}
                                  overdueLevel="none"
                                />
                              </>
                            )}
                            {record.status === 'overdue' && (
                              <>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border-2 border-red-200 text-red-700 text-xs font-bold animate-pulse">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  {isRTL ? 'متأخر' : 'Overdue'}
                                </span>
                                <ReturnButton 
                                  exitId={record.id}
                                  studentName={record.studentName}
                                  requiresScan={record.requiresScanReturn}
                                  overdueLevel={record.overdueLevel}
                                />
                              </>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex flex-col items-center gap-4"
                        >
                          <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center">
                            <Users className="w-10 h-10 text-slate-400" />
                          </div>
                          <div>
                            <div className="text-slate-500 font-semibold text-lg mb-1">{isRTL ? 'لا توجد طلبات خروج اليوم' : 'No exit requests today'}</div>
                            <div className="text-sm text-slate-400">{isRTL ? 'أنشئ خروج جديد للبدء' : 'Create a new exit to get started'}</div>
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Emergency Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="rounded-3xl bg-gradient-to-br from-red-50 via-orange-50 to-red-50 border-2 border-red-200 p-8 shadow-lg"
        >
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-bold text-green-700 uppercase tracking-wider">{isRTL ? 'النظام آمن' : 'System Secure'}</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                <Shield className="w-7 h-7 text-red-600" />
                {isRTL ? 'بروتوكولات الطوارئ جاهزة' : 'Emergency Protocols Ready'}
              </h3>
              <p className="text-slate-700 leading-relaxed max-w-2xl">
                {isRTL 
                  ? 'جميع بوابات الخروج متزامنة مع الأمن المركزي. مسارات الخروج الطارئة واضحة وتجاوزات النظام جاهزة للموظفين المصرح لهم.'
                  : 'All exit gates are synchronized with central security. Emergency exit routes are clear and system overrides are ready for authorized personnel.'
                }
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => (window.location.href = '/dashboard/exits/emergency')}
                className="flex items-center gap-2 px-6 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl shadow-lg shadow-red-500/30 transition-all"
              >
                <AlertTriangle className="w-5 h-5" />
                {isRTL ? 'خروج طارئ' : 'Emergency Exit'}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-bold rounded-2xl transition-all"
              >
                <Lock className="w-5 h-5" />
                {isRTL ? 'إغلاق كامل' : 'Full Lockdown'}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-bold rounded-2xl transition-all"
              >
                <Bell className="w-5 h-5" />
                {isRTL ? 'تنبيه الموظفين' : 'Alert Staff'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
    </ErrorBoundary>
  );
}
