/**
 * History Client Component
 *
 * Premium UI matching the dashboard design language.
 * Uses React Query for data fetching with Supabase client.
 * No separate shell - rendered inside the existing DashboardLayout.
 *
 * @version 2.0.0
 */

'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Calendar,
  Clock,
  QrCode,
  LogOut,
  Shield,
  TrendingUp,
  Search,
  Filter,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Users,
  Timer,
  Sparkles,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { PERFORMANCE_BUDGETS } from '@/lib/constants/performance-budgets';
import { useTranslation } from '@/lib/i18n';

type EventType = 'attendance' | 'exit' | 'behavior';
type DateRange = 'today' | 'week' | 'month';

interface HistoryStats {
  attendanceToday: number;
  exitsToday: number;
  incidentsToday: number;
  totalToday: number;
}

interface HistoryClientProps {
  role: string;
  schoolId: string;
  teacherId: number | null;
  initialStats: HistoryStats;
}

interface HistoryEvent {
  id: string;
  type: EventType;
  timestamp: string;
  title: string;
  subtitle: string | null;
  metadata: Record<string, any>;
  status: string;
}

// Color system matching dashboard
const EVENT_COLORS = {
  attendance: { color: '#7C3AED', bg: '#F3E8FF', border: 'border-purple-200', label: 'Attendance' },
  exit: { color: '#F97316', bg: '#FFEDD5', border: 'border-orange-200', label: 'Exits' },
  behavior: { color: '#EF4444', bg: '#FEE2E2', border: 'border-red-200', label: 'Behavior' },
} as const;

const EVENT_ICONS = {
  attendance: QrCode,
  exit: LogOut,
  behavior: Shield,
} as const;

export function HistoryClient({ role, schoolId, teacherId, initialStats }: HistoryClientProps) {
  const { t, language } = useTranslation();
  const [dateRange, setDateRange] = useState<DateRange>('today');
  const [selectedType, setSelectedType] = useState<EventType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: events = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['history-events', schoolId, dateRange, selectedType, teacherId],
    queryFn: async () => {
      const supabase = createClient();
      const allEvents: HistoryEvent[] = [];

      const getDateFilter = () => {
        const now = new Date();
        if (dateRange === 'today') {
          const todayStart = now.toISOString().split('T')[0] + 'T00:00:00';
          console.log('[History] Date filter (today):', todayStart, 'Current time:', now.toISOString());
          return todayStart;
        } else if (dateRange === 'week') {
          const d = new Date();
          d.setDate(d.getDate() - 7);
          console.log('[History] Date filter (week):', d.toISOString());
          return d.toISOString();
        } else {
          const d = new Date();
          d.setMonth(d.getMonth() - 1);
          console.log('[History] Date filter (month):', d.toISOString());
          return d.toISOString();
        }
      };

      const dateFilter = getDateFilter();
      console.log('[History] Query params:', { schoolId, dateRange, selectedType, dateFilter });

      // Fetch in parallel based on selected type
      const promises: Promise<void>[] = [];

      if (selectedType === 'all' || selectedType === 'attendance') {
        promises.push(
          (async () => {
            let q = supabase
              .from('attendance_sessions')
              .select('id, school_id, teacher_id, mode, started_at, ended_at, total_scans, unique_students, location, created_at')
              .eq('school_id', String(schoolId))
              .eq('mode', 'attendance')
              .gte('started_at', dateFilter)
              .order('started_at', { ascending: false })
              .limit(30);

            const { data, error } = await q;
            console.log('[History] Attendance query result:', { data, error, count: data?.length });
            if (error) {
              console.error('[History] Attendance query error:', error);
              throw error;
            }

            for (const s of (data || []) as any[]) {
              const dur = s.ended_at
                ? Math.round((new Date(String(s.ended_at)).getTime() - new Date(String(s.started_at)).getTime()) / 60000)
                : 0;
              allEvents.push({
                id: s.id,
                type: 'attendance',
                timestamp: s.started_at,
                title: t.dashboard.attendanceSession,
                subtitle: s.location || 'Classroom',
                metadata: { totalScans: s.total_scans || 0, uniqueStudents: s.unique_students || 0, duration: dur },
                status: s.ended_at ? 'completed' : 'active',
              });
            }
          })()
        );
      }

      if (selectedType === 'all' || selectedType === 'exit') {
        promises.push(
          (async () => {
            let q = supabase
              .from('exit_requests')
              .select('*, students(full_name_ar, full_name_en)')
              .eq('school_id', String(schoolId))
              .gte('requested_at', dateFilter)
              .order('requested_at', { ascending: false })
              .limit(30);

            const { data, error } = await q;
            console.log('[History] Exit query result:', { data, error, count: data?.length });
            if (error) {
              console.error('[History] Exit query error:', error);
              throw error;
            }

            for (const e of (data || []) as any[]) {
              const name = e.students?.full_name_en || e.students?.full_name_ar || 'Student';
              const isOverdue = e.status === 'overdue' || (e.status === 'approved' && e.expected_return_at && new Date() > new Date(String(e.expected_return_at)));
              const duration = e.duration_minutes || e.expected_duration_minutes || 15;
              allEvents.push({
                id: e.id,
                type: 'exit',
                timestamp: e.requested_at,
                title: name,
                subtitle: e.destination_id || 'Exit Pass',
                metadata: { duration, status: e.status, isOverdue, destination: e.destination_id || 'Exit' },
                status: isOverdue ? 'overdue' : e.status,
              });
            }
          })()
        );
      }

      if (selectedType === 'all' || selectedType === 'behavior') {
        promises.push(
          (async () => {
            let q = supabase
              .from('behavior_records')
              .select('*, students(full_name_ar, full_name_en, grade, section)')
              .eq('school_id', String(schoolId))
              .gte('created_at', dateFilter)
              .order('created_at', { ascending: false })
              .limit(30);

            const { data, error } = await q;
            console.log('[History] Behavior query result:', { data, error, count: data?.length });
            if (error) {
              console.error('[History] Behavior query error:', error);
              throw error;
            }

            for (const i of (data || []) as any[]) {
              const name = i.students?.full_name_en || i.students?.full_name_ar || 'Student';
              const classInfo = i.students?.grade && i.students?.section ? `Grade ${i.students.grade}${i.students.section}` : 'Behavior Incident';
              const violation = i.incident_type ? i.incident_type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : 'Violation';
              allEvents.push({
                id: i.id,
                type: 'behavior',
                timestamp: i.incident_time || i.created_at,
                title: i.type === 'positive' ? t.dashboard.positiveBehavior : t.dashboard.behaviorIncident,
                subtitle: classInfo,
                metadata: {
                  student: name,
                  violation,
                  severity: i.severity_level,
                  incidentType: i.type,
                  resolutionStatus: i.resolution_status,
                },
                status: i.resolution_status === 'resolved' ? 'resolved' : 'pending',
              });
            }
          })()
        );
      }

      await Promise.all(promises);

      // Sort all events by timestamp descending
      allEvents.sort((a, b) => new Date(String(b.timestamp)).getTime() - new Date(String(a.timestamp)).getTime());

      console.log('[History] Final events:', { total: allEvents.length, byType: { 
        attendance: allEvents.filter(e => e.type === 'attendance').length,
        exit: allEvents.filter(e => e.type === 'exit').length,
        behavior: allEvents.filter(e => e.type === 'behavior').length
      }});

      return allEvents;
    },
    enabled: !!schoolId,
    staleTime: PERFORMANCE_BUDGETS.STALE_TIME,
    gcTime: PERFORMANCE_BUDGETS.GC_TIME,
    refetchInterval: false,
  });

  // Filter by search
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter(e =>
      e.title.toLowerCase().includes(q) ||
      e.subtitle?.toLowerCase().includes(q) ||
      e.metadata?.student?.toLowerCase().includes(q) ||
      e.metadata?.violation?.toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  // Group events by date
  const groupedEvents = useMemo(() => {
    const groups: Record<string, HistoryEvent[]> = {};
    for (const event of filteredEvents) {
      const date = new Date(String(event.timestamp)).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(event);
    }
    return groups;
  }, [filteredEvents]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // Stats metrics
  const metrics = [
    { label: t.dashboard.totalToday, value: initialStats.totalToday, icon: TrendingUp, color: '#7C3AED' },
    { label: t.attendance.title, value: initialStats.attendanceToday, icon: QrCode, color: '#3B82F6' },
    { label: t.exits.title, value: initialStats.exitsToday, icon: LogOut, color: '#F97316' },
    { label: t.stats.incidentsToday, value: initialStats.incidentsToday, icon: Shield, color: '#EF4444' },
  ];

  const dateRanges: { key: DateRange; label: string }[] = [
    { key: 'today', label: t.time.today },
    { key: 'week', label: t.time.thisWeek },
    { key: 'month', label: t.time.thisMonth },
  ];

  const typeFilters: { key: EventType | 'all'; label: string; icon: any; color: string }[] = [
    { key: 'all', label: t.dashboard.allEvents, icon: History, color: '#7C3AED' },
    { key: 'attendance', label: t.attendance.title, icon: QrCode, color: '#7C3AED' },
    { key: 'exit', label: t.exits.title, icon: LogOut, color: '#F97316' },
    { key: 'behavior', label: t.behavior.title, icon: Shield, color: '#EF4444' },
  ];

  return (
    <div className="w-full min-h-full p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* Hero Header */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          className="relative w-full overflow-hidden rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #6B21A8 0%, #7C3AED 50%, #A78BFA 100%)',
          }}
        >
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20 -translate-y-48 translate-x-48 bg-white blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 translate-y-32 -translate-x-32 bg-white blur-3xl" />

          <div className="relative z-10 p-6 lg:p-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs lg:text-sm font-semibold uppercase tracking-widest mb-2 text-purple-200">
                  Activity Timeline
                </p>
                <h1 className="text-2xl lg:text-4xl font-bold text-white leading-tight">
                  {t.dashboard.historyLogbook}
                </h1>
                <p className="text-base lg:text-lg text-purple-100 mt-2">
                  {t.dashboard.yourCompleteActivityTimeline}
                </p>
              </div>
              <button
                onClick={handleRefresh}
                disabled={isRefetching}
                className="flex items-center gap-2 px-5 py-3 bg-white/15 backdrop-blur-sm text-white font-semibold rounded-2xl hover:bg-white/25 active:scale-95 transition-all border border-white/20"
              >
                <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {/* Hero Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
              {metrics.map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  className="p-3 md:p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
                >
                  <div className="flex items-center justify-between mb-3">
                    <metric.icon className="w-4 h-4 md:w-5 md:h-5 text-white" strokeWidth={2} />
                  </div>
                  <p className="text-2xl md:text-3xl font-bold text-white mb-1 truncate">{metric.value}</p>
                  <p className="text-xs md:text-sm text-purple-200 truncate">{metric.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Filters Bar */}
        <div className="bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] p-4 md:p-6">
          <div className="flex flex-col lg:flex-row gap-4">

            {/* Date Range */}
            <div className="flex-1">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 mb-3">
                <Calendar className="w-3.5 h-3.5" />
                Date Range
              </label>
              <div className="flex gap-2">
                {dateRanges.map((range) => (
                  <button
                    key={range.key}
                    onClick={() => setDateRange(range.key)}
                    className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                      dateRange === range.key
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Type Filter */}
            <div className="flex-1">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 mb-3">
                <Filter className="w-3.5 h-3.5" />
                Event Type
              </label>
              <div className="flex gap-2 flex-wrap">
                {typeFilters.map((tf) => (
                  <button
                    key={tf.key}
                    onClick={() => setSelectedType(tf.key)}
                    className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                      selectedType === tf.key
                        ? 'text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95'
                    }`}
                    style={selectedType === tf.key ? { backgroundColor: tf.color, boxShadow: `0 4px 14px ${tf.color}40` } : {}}
                  >
                    <tf.icon className="w-3.5 h-3.5" />
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="lg:w-64">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400/90 mb-3">
                <Search className="w-3.5 h-3.5" />
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.dashboard.searchEvents}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Events Timeline */}
        <div className="space-y-6">
          {isLoading ? (
            <LoadingSkeleton />
          ) : filteredEvents.length === 0 ? (
            <EmptyState dateRange={dateRange} selectedType={selectedType} t={t} />
          ) : (
            Object.entries(groupedEvents).map(([date, dayEvents], groupIndex) => (
              <motion.div
                key={date}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: groupIndex * 0.1 }}
              >
                {/* Date Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-sm font-semibold text-slate-600">{date}</span>
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    {dayEvents.length} event{dayEvents.length !== 1 ? 's' : ''}
                  </span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                {/* Event Cards */}
                <div className="space-y-3">
                  {dayEvents.map((event, index) => (
                    <EventCard key={event.id} event={event} index={index} />
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Event Card Component
function EventCard({ event, index }: { event: HistoryEvent; index: number }) {
  const eventType = String(event.type) as keyof typeof EVENT_COLORS;
  const config = EVENT_COLORS[eventType];
  const Icon = EVENT_ICONS[eventType];
  const time = new Date(String(event.timestamp)).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleClick = () => {
    // Navigate to detail page based on event type
    if (event.type === 'attendance') {
      window.location.href = `/dashboard/history/attendance?attendanceId=${event.id}`;
    } else if (event.type === 'exit') {
      window.location.href = `/dashboard/history/exit?exitId=${event.id}`;
    } else if (event.type === 'behavior') {
      window.location.href = `/dashboard/history/behavior?flagId=${event.id}`;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={handleClick}
      className={`group relative overflow-hidden p-4 md:p-5 bg-white/95 backdrop-blur-xl rounded-[22px] border border-white/60 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div
          className="flex-shrink-0 flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-[14px] transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: config.bg }}
        >
          <Icon className="w-5 h-5 md:w-6 md:h-6" style={{ color: config.color }} strokeWidth={2} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <h3 className="text-sm md:text-base font-bold text-slate-800 truncate group-hover:text-purple-600 transition-colors">
                {event.title}
              </h3>
              {event.subtitle && (
                <p className="text-xs md:text-sm text-slate-500 truncate mt-0.5">{event.subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="px-2.5 py-1 bg-slate-50 rounded-lg text-xs font-semibold text-slate-500 tabular-nums">
                {time}
              </span>
            </div>
          </div>

          {/* Metadata badges */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {event.type === 'attendance' && (
              <>
                <Badge icon={<Users className="w-3 h-3" />} color="purple">
                  {event.metadata.uniqueStudents} students
                </Badge>
                <Badge icon={<QrCode className="w-3 h-3" />} color="blue">
                  {event.metadata.totalScans} scans
                </Badge>
                {event.metadata.duration > 0 && (
                  <Badge icon={<Timer className="w-3 h-3" />} color="green">
                    {event.metadata.duration} min
                  </Badge>
                )}
                <StatusBadge status={event.status} />
              </>
            )}

            {event.type === 'exit' && (
              <>
                <Badge icon={<ArrowRight className="w-3 h-3" />} color="orange">
                  {event.metadata.destination}
                </Badge>
                <Badge icon={<Timer className="w-3 h-3" />} color="blue">
                  {event.metadata.duration} min
                </Badge>
                <StatusBadge status={event.status} />
              </>
            )}

            {event.type === 'behavior' && (
              <>
                <Badge icon={<Users className="w-3 h-3" />} color="purple">
                  {event.metadata.student}
                </Badge>
                {event.metadata.violation && (
                  <Badge color="red">
                    {event.metadata.violation.replace(/_/g, ' ')}
                  </Badge>
                )}
                <SeverityBadge level={event.metadata.severity} />
                <StatusBadge status={event.status} />
              </>
            )}
          </div>
        </div>

        {/* Type indicator line */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-full"
          style={{ backgroundColor: config.color }}
        />
      </div>
    </motion.div>
  );
}

// Badge Components
function Badge({
  children,
  color,
  icon,
}: {
  children: React.ReactNode;
  color: 'purple' | 'blue' | 'green' | 'orange' | 'red' | 'slate';
  icon?: React.ReactNode;
}) {
  const colorMap = {
    purple: 'bg-purple-50 text-purple-700',
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    orange: 'bg-orange-50 text-orange-700',
    red: 'bg-red-50 text-red-700',
    slate: 'bg-slate-50 text-slate-600',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold ${colorMap[color]}`}>
      {icon}
      {children}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'completed' || status === 'returned' || status === 'resolved') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-green-50 text-green-700">
        <CheckCircle2 className="w-3 h-3" />
        {status === 'resolved' ? 'Resolved' : 'Completed'}
      </span>
    );
  }
  if (status === 'overdue' || status === 'alert') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-red-50 text-red-700 animate-pulse">
        <AlertTriangle className="w-3 h-3" />
        Overdue
      </span>
    );
  }
  if (status === 'active' || status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-700">
        <Clock className="w-3 h-3" />
        Active
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700">
        <Clock className="w-3 h-3" />
        Pending
      </span>
    );
  }
  return null;
}

function SeverityBadge({ level }: { level: string }) {
  if (!level) return null;
  const map: Record<string, { label: string; cls: string }> = {
    level_1: { label: 'Level 1', cls: 'bg-yellow-50 text-yellow-700' },
    level_2: { label: 'Level 2', cls: 'bg-orange-50 text-orange-700' },
    level_3: { label: 'Level 3', cls: 'bg-red-50 text-red-700' },
  };
  const config = map[level];
  if (!config) return null;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold ${config.cls}`}>
      <AlertTriangle className="w-3 h-3" />
      {config.label}
    </span>
  );
}

// Loading Skeleton
function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="bg-white/95 rounded-[22px] border border-white/60 shadow-sm p-5"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-[14px]" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-48 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg" />
              <div className="h-4 w-32 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg" />
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg" />
                <div className="h-6 w-16 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg" />
              </div>
            </div>
            <div className="h-6 w-16 bg-gradient-to-r from-slate-200/80 via-slate-100/50 to-slate-200/80 bg-[length:200%_100%] animate-shimmer rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Empty State
function EmptyState({ dateRange, selectedType, t }: { dateRange: string; selectedType: string; t: any }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-6">
        <History className="w-10 h-10 text-slate-300" />
      </div>
      <h3 className="text-lg font-bold text-slate-700 mb-2">{t.dashboard.noEventsFound}</h3>
      <p className="text-sm text-slate-500 text-center max-w-md">
        {selectedType === 'all'
          ? t.dashboard.noActivityRecorded
          : `${t.common.no} ${selectedType} ${t.dashboard.noEventsFound.toLowerCase()}`}
      </p>
    </div>
  );
}

