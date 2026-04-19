'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { ErrorBoundary } from '@/lib/error-handling/error-boundary';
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
  ChevronRight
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
  status: 'verified' | 'pending' | 'overdue';
  grade: number;
  section: string;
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
  const [exitRequests, setExitRequests] = useState<ExitRequest[]>(initialExitRequests);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLive, setIsLive] = useState(true);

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
          console.log('Exit request change detected:', payload);
          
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
      const reqDate = new Date(req.requested_at);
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
      .forEach((req) => {
        const dest = DESTINATION_MAP[req.destination_id] || req.destination_id;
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
        const reqDate = new Date(req.requested_at);
        return reqDate >= today && reqDate < tomorrow && req.status !== 'cancelled';
      })
      .sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime())
      .slice(0, 10)
      .map((req) => {
        const student = students.find((s) => s.id === req.student_id);
        const nameParts = student?.full_name_ar?.split(' ') || ['غير', 'معروف'];
        const initials =
          nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);

        const requestTime = new Date(req.requested_at);
        const timeStr = requestTime.toLocaleTimeString('ar-SA', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        let status: 'verified' | 'pending' | 'overdue' = 'pending';
        if (req.status === 'returned') status = 'verified';
        else if (req.status === 'overdue') status = 'overdue';
        else if (req.status === 'approved') status = 'verified';

        return {
          id: req.id,
          studentName: student?.full_name_ar || 'غير معروف',
          initials,
          destination: DESTINATION_MAP[req.destination_id] || req.destination_id,
          time: timeStr,
          status,
          grade: student?.grade || 0,
          section: student?.section || '',
        };
      });
  }, [exitRequests, students, currentTime]);

  return (
    <ErrorBoundary>
      <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20">
        <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
          {/* Hero Header - Inspired by Behavior Page */}
          <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 shadow-2xl shadow-purple-500/20">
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
                      Exit Management
                    </p>
                    <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">
                      Student Exit Portal
                    </h1>
                  </div>
                </div>
                
                {/* Live Status Badge */}
                <AnimatePresence>
                  {isLive && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20"
                    >
                      <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-sm font-bold text-white">LIVE</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <p className="text-white/90 text-lg mb-8 max-w-2xl">
                Secure, real-time exit tracking and monitoring for student safety and accountability.
              </p>

              {/* Primary Action Button - Hero First */}
              <button
                onClick={() => (window.location.href = '/dashboard/exits/new?step=0')}
                className="group relative overflow-hidden bg-white hover:bg-white text-purple-600 rounded-[24px] px-8 py-6 shadow-2xl hover:shadow-white/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
              >
                <div className="relative flex items-center gap-4">
                  <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/40 group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                    <Plus className="w-8 h-8 text-white" strokeWidth={3} />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-0.5">New Exit Request</h3>
                    <p className="text-sm text-slate-600">Create exit permit quickly</p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-purple-600 group-hover:translate-x-1 transition-transform duration-300 flex-shrink-0" />
                </div>
              </button>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">In Transit</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{studentsInTransit}</div>
                  <div className="text-white/60 text-xs mt-1">Active now</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">Completed</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{stats.returned}</div>
                  <div className="text-white/60 text-xs mt-1">Today</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">Pending</div>
                  </div>
                  <div className="text-white text-3xl font-bold">{stats.pending}</div>
                  <div className="text-white/60 text-xs mt-1">Awaiting</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-white/70" />
                    <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">Security</div>
                  </div>
                  <div className="text-white text-3xl font-bold">100%</div>
                  <div className="text-white/60 text-xs mt-1">Monitored</div>
                </div>
              </div>
            </div>
          </section>

        {/* Monitoring Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Monitoring Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm sticky top-24"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Live Monitoring</h2>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-bold text-green-700">LIVE</span>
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
                    <div className="text-sm text-slate-500 font-semibold mt-1">in transit</div>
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
                        <div className="text-sm font-bold text-amber-900">Pending</div>
                        <div className="text-xs text-amber-600">Awaiting approval</div>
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
                        <div className="text-sm font-bold text-red-900">Overdue</div>
                        <div className="text-xs text-red-600">Requires attention</div>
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
                    Active Destinations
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

          {/* Recent Departures Table */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9 }}
            className="lg:col-span-2 rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Recent Departures</h2>
              <p className="text-sm text-slate-600 mt-1">Latest exit activity and status</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-slate-100 bg-slate-50">
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                      Destination
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">
                      Status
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
                                Grade {record.grade} • {record.section}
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
                        <td className="px-6 py-4 text-right">
                          {record.status === 'verified' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 border-2 border-green-200 text-green-700 text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Completed
                            </span>
                          )}
                          {record.status === 'pending' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-700 text-xs font-bold">
                              <Clock className="w-3.5 h-3.5" />
                              Pending
                            </span>
                          )}
                          {record.status === 'overdue' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border-2 border-red-200 text-red-700 text-xs font-bold animate-pulse">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Overdue
                            </span>
                          )}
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
                            <div className="text-slate-500 font-semibold text-lg mb-1">No exit requests today</div>
                            <div className="text-sm text-slate-400">Create a new exit to get started</div>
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
                <span className="text-xs font-bold text-green-700 uppercase tracking-wider">System Secure</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                <Shield className="w-7 h-7 text-red-600" />
                Emergency Protocols Ready
              </h3>
              <p className="text-slate-700 leading-relaxed max-w-2xl">
                All exit gates are synchronized with central security. Emergency exit routes are clear and system overrides are ready for authorized personnel.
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
                Emergency Exit
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-bold rounded-2xl transition-all"
              >
                <Lock className="w-5 h-5" />
                Full Lockdown
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-bold rounded-2xl transition-all"
              >
                <Bell className="w-5 h-5" />
                Alert Staff
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
    </ErrorBoundary>
  );
}
