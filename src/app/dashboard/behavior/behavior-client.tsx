'use client';
/* eslint-disable react-hooks/preserve-manual-memoization */

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Plus, ChevronRight, RefreshCw, BarChart3, Activity, Award, Target, AlertTriangle, Sparkles, CheckCircle2, Clock, Star, TrendingUp, TrendingDown, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import type { Database } from '@/lib/supabase/types';
import { useTranslation } from '@/lib/i18n-stub';
import { StatCardSkeleton, EmptyState, IncidentListSkeleton, LeaderboardSkeleton } from '@/components/loading';
import { BehaviorStats } from '@/features/behavior/components/dashboard/behavior-stats';
import { IncidentList } from '@/features/behavior/components/dashboard/incident-list';
import { IncidentChart } from '@/features/behavior/components/dashboard/incident-chart';
import { StudentLeaderboard } from '@/features/behavior/components/dashboard/student-leaderboard';

type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type Student = Database['public']['Tables']['students']['Row'];

interface BehaviorClientProps {
  incidents: BehaviorIncident[];
  students: Student[];
}

interface BehaviorRecord {
  id: string;
  studentName: string;
  initials: string;
  incidentType: string;
  time: string;
  severity: 1 | 2 | 3;
  status: 'pending' | 'in_progress' | 'resolved';
  type: 'positive' | 'negative';
}

interface ViolationStat {
  type: string;
  count: number;
  percentage: number;
  color: string;
  icon: string;
}

interface LeaderboardStudent {
  id: number;
  name: string;
  initials: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
  class: string;
}

interface BehaviorClientProps {
  incidents: BehaviorIncident[];
  students: Student[];
}

export function BehaviorClient({ incidents: initialIncidents, students: initialStudents }: BehaviorClientProps) {
  const router = useRouter();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [selectedView, setSelectedView] = useState<'overview' | 'incidents' | 'analytics'>('overview');

  // Use React Query for client-side caching and real-time updates
  const { data: incidents = initialIncidents, isLoading: isLoadingIncidents } = useQuery({
    queryKey: ['behavior-incidents', session?.schoolId],
    queryFn: async () => {
      if (!session?.schoolId) return initialIncidents;
      
      const supabase = createClient();
      const { data, error } = await supabase
        .from('behavior_incidents')
        .select('*')
        .eq('school_id', session.schoolId)
        .order('incident_time', { ascending: false })
        .limit(100);
      
      if (error) {
        console.error('Error fetching incidents:', error);
        return initialIncidents;
      }
      
      return data || initialIncidents;
    },
    initialData: initialIncidents,
    staleTime: 30000,
    refetchInterval: 60000,
  });

  const { data: students = initialStudents } = useQuery({
    queryKey: ['students', session?.schoolId],
    queryFn: async () => {
      if (!session?.schoolId) return initialStudents;
      
      const supabase = createClient();
      const { data, error } = await supabase
        .from('students')
        .select('id, full_name_ar, full_name_en, grade, section, risk_score, is_active')
        .eq('school_id', session.schoolId)
        .eq('is_active', true)
        .order('full_name_ar')
        .limit(500);
      
      if (error) {
        console.error('Error fetching students:', error);
        return initialStudents;
      }
      
      return data || initialStudents;
    },
    initialData: initialStudents,
    staleTime: 60000,
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['behavior-incidents'] });
    queryClient.invalidateQueries({ queryKey: ['students'] });
  };

  // Calculate statistics from real data
  const activeIncidents = useMemo(
    () => incidents.filter((i) => i.status === 'pending_decision' || i.status === 'logged' || i.status === 'shared').length,
    [incidents]
  );

  const resolvedIncidents = useMemo(
    () => incidents.filter((i) => i.status === 'resolved').length,
    [incidents]
  );

  const positiveIncidents = useMemo(
    () => incidents.filter((i) => i.type === 'positive').length,
    [incidents]
  );

  const negativeIncidents = useMemo(
    () => incidents.filter((i) => i.type === 'negative').length,
    [incidents]
  );

  const resolutionRate = useMemo(
    () => (incidents.length > 0 ? Math.round((resolvedIncidents / incidents.length) * 100) : 0),
    [incidents, resolvedIncidents]
  );

  // Calculate this week's incidents
  const thisWeekIncidents = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return incidents.filter((i) => new Date(i.incident_time) >= oneWeekAgo).length;
  }, [incidents]);

  // Calculate average response time
  const avgResponseTime = useMemo(() => {
    const resolvedWithTime = incidents.filter(
      (i) => i.resolution_status === 'resolved' && i.resolved_at && i.incident_time
    );
    if (resolvedWithTime.length === 0) return '0m';
    
    const totalMinutes = resolvedWithTime.reduce((sum, i) => {
      const start = new Date(i.incident_time).getTime();
      const end = new Date(i.resolved_at!).getTime();
      return sum + (end - start) / (1000 * 60);
    }, 0);
    
    const avg = Math.round(totalMinutes / resolvedWithTime.length);
    if (avg < 60) return `${avg}m`;
    return `${Math.round(avg / 60)}h`;
  }, [incidents]);

  // Get incident type statistics with proper mapping
  const violationStats: ViolationStat[] = useMemo(() => {
    const incidentTypes = incidents.reduce((acc, incident) => {
      const type = incident.incident_type;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = incidents.length || 1;
    
    // Icon mapping for common incident types
    const iconMap: Record<string, string> = {
      disruption: '🔊',
      late: '⏰',
      phone_use: '📱',
      incomplete_work: '📋',
      helping_others: '🤝',
      excellent_participation: '🙋',
      perfect_homework: '📝',
      leadership: '⭐',
      disrespect: '😠',
      fighting: '🥊',
    };
    
    // Color mapping based on incident type
    const colorMap: Record<string, string> = {
      disruption: 'bg-orange-500',
      late: 'bg-yellow-500',
      phone_use: 'bg-blue-500',
      incomplete_work: 'bg-purple-500',
      helping_others: 'bg-green-500',
      excellent_participation: 'bg-emerald-500',
      perfect_homework: 'bg-teal-500',
      leadership: 'bg-indigo-500',
      disrespect: 'bg-red-500',
      fighting: 'bg-rose-600',
    };

    const stats = Object.entries(incidentTypes)
      .map(([type, count]) => ({
        type: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count,
        percentage: Math.round((count / total) * 100),
        color: colorMap[type] || 'bg-slate-500',
        icon: iconMap[type] || '📌',
      }))
      .sort((a, b) => b.count - a.count);

    return stats.slice(0, 6);
  }, [incidents]);

  // Get recent incidents with proper data mapping
  const recentIncidents: BehaviorRecord[] = useMemo(() => {
    return incidents.slice(0, 20).map((incident) => {
      const student = students.find((s) => s.id === incident.student_id);
      const timeAgo = getTimeAgo(new Date(incident.incident_time));

      const severityMap = { level_1: 1, level_2: 2, level_3: 3 } as const;
      const severity = severityMap[incident.severity_level] || 1;

      const fullName = student?.full_name_ar || 'Unknown Student';
      const nameParts = fullName.split(' ');
      const initials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);
      const shortName = nameParts.length >= 2 ? `${nameParts[0]} ${nameParts[1]}` : nameParts[0];

      return {
        id: incident.id,
        studentName: shortName,
        initials,
        incidentType: incident.incident_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        time: timeAgo,
        severity,
        status: incident.resolution_status,
        type: incident.type,
      };
    });
  }, [incidents, students]);

  // Calculate top performing students
  const topStudents: LeaderboardStudent[] = useMemo(() => {
    return [...students]
      .sort((a, b) => a.risk_score - b.risk_score)
      .slice(0, 5)
      .map((student, index) => {
        const fullName = student.full_name_ar;
        const nameParts = fullName.split(' ');
        const initials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);
        const shortName = nameParts.length >= 2 ? `${nameParts[0]} ${nameParts[1]}` : nameParts[0];
        const score = Math.round((1 - student.risk_score) * 100);

        return {
          id: student.id,
          name: shortName,
          initials,
          score,
          trend: (index % 3 === 0 ? 'up' : index % 3 === 1 ? 'stable' : 'down') as 'up' | 'down' | 'stable',
          class: `Grade ${student.grade}/${student.section}`,
        };
      });
  }, [students]);

  // Calculate students needing attention
  const attentionNeeded: LeaderboardStudent[] = useMemo(() => {
    const studentIncidentCounts = incidents.reduce((acc, incident) => {
      acc[incident.student_id] = (acc[incident.student_id] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return [...students]
      .map((student) => ({
        student,
        incidentCount: studentIncidentCounts[student.id] || 0,
      }))
      .filter((item) => item.incidentCount > 0)
      .sort((a, b) => b.incidentCount - a.incidentCount)
      .slice(0, 3)
      .map((item, index) => {
        const fullName = item.student.full_name_ar;
        const nameParts = fullName.split(' ');
        const initials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);
        const shortName = nameParts.length >= 2 ? `${nameParts[0]} ${nameParts[1]}` : nameParts[0];

        return {
          id: item.student.id,
          name: shortName,
          initials,
          score: item.incidentCount,
          trend: (index === 0 ? 'up' : 'stable') as 'up' | 'down' | 'stable',
          class: `Grade ${item.student.grade}/${item.student.section}`,
        };
      });
  }, [students, incidents]);

  function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('ar-OM');
  }

  const getSeverityStyles = (severity: 1 | 2 | 3) => {
    switch (severity) {
      case 1:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-700',
          badge: 'bg-blue-500',
        };
      case 2:
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-200',
          text: 'text-orange-700',
          badge: 'bg-orange-500',
        };
      case 3:
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-700',
          badge: 'bg-red-500',
        };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-orange-500" />;
      case 'in_progress':
        return <Activity className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20">
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6" style={{ position: 'relative', zIndex: 0 }}>
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 shadow-2xl shadow-purple-500/20">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" />
          </div>

          <div className="relative z-10 p-8 md:p-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">{t('behavior.behavior')} {t('dashboard.dashboard')}</p>
                  <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">{t('behavior.behavior')} {t('dashboard.overview')}</h1>
                </div>
              </div>
              
              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={isLoadingIncidents}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                title={t('actions.refresh')}
              >
                <RefreshCw className={cn("w-5 h-5 text-white", isLoadingIncidents && "animate-spin")} />
              </button>
            </div>

            <p className="text-white/90 text-lg mb-8 max-w-2xl">
              Building better behavior through understanding and support. Track incidents, celebrate progress, and foster growth.
            </p>

            {/* New Behavior Button */}
            <div className="mb-8 flex flex-col md:flex-row gap-4">
              <button
                onClick={() => router.push('/dashboard/behavior/new?step=0')}
                className="group relative overflow-hidden bg-white hover:bg-white text-purple-600 rounded-[24px] px-8 py-6 shadow-2xl hover:shadow-white/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex-1"
              >
                <div className="relative flex items-center gap-4">
                  <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/40 group-hover:scale-110 group-hover:rotate-90 transition-all duration-300 flex-shrink-0">
                    <Plus className="w-8 h-8 text-white" strokeWidth={3} />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-0.5">{t('behavior.reportIncident')}</h3>
                    <p className="text-sm text-slate-600">{t('behavior.behavior')} {t('dashboard.reports')}</p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-purple-600 group-hover:translate-x-1 transition-transform duration-300 flex-shrink-0" />
                </div>
              </button>

              {/* Quick Exit Button */}
              <button
                onClick={() => router.push('/dashboard/exits/new?step=0')}
                className="group relative overflow-hidden bg-orange-500 hover:bg-orange-600 text-white rounded-[24px] px-6 py-6 shadow-2xl hover:shadow-orange-500/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] md:w-auto"
              >
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[16px] bg-white/20 flex items-center justify-center group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold mb-0.5">Quick Exit</h3>
                    <p className="text-xs text-white/80">Fast exit permit</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{t('student.active')}</div>
                </div>
                <div className="text-white text-3xl font-bold">{activeIncidents}</div>
                <div className="text-white/60 text-xs mt-1">{t('behavior.incidents')} {t('time.today')}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{t('behavior.resolved')}</div>
                </div>
                <div className="text-white text-3xl font-bold">{resolutionRate}%</div>
                <div className="text-white/60 text-xs mt-1">{t('dashboard.statistics')}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{t('time.thisWeek')}</div>
                </div>
                <div className="text-white text-3xl font-bold">{incidents.length}</div>
                <div className="text-white/60 text-xs mt-1">{t('principal.total')} {t('behavior.incidents')}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">{t('dashboard.analytics')}</div>
                </div>
                <div className="text-white text-3xl font-bold">12m</div>
                <div className="text-white/60 text-xs mt-1">{t('time.time')}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Violation Statistics */}
        <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{t('behavior.behavior')} {t('dashboard.overview')}</h2>
                <p className="text-sm text-slate-600">{t('behavior.incidents')} {t('time.thisWeek')}</p>
              </div>
            </div>
          </div>

          {isLoadingIncidents ? (
            <StatCardSkeleton />
          ) : violationStats.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title={t('behavior.loading.noBehaviorData')}
              message={t('behavior.loading.behaviorDataMessage')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {violationStats.map((stat, index) => (
                <div
                  key={index}
                  className="group relative overflow-hidden bg-gradient-to-br from-slate-50 to-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                >
                  <div className="mb-3">
                    <div className="text-3xl font-bold text-slate-900 mb-1">{stat.count}</div>
                    <div className="text-sm font-semibold text-slate-600">{stat.type}</div>
                  </div>

                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full transition-all duration-500', stat.color)} style={{ width: `${stat.percentage}%` }} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{stat.percentage}% of total</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Latest Incidents */}
        <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{t('activity.recentActivity')}</h2>
                <p className="text-sm text-slate-600">{t('behavior.behaviorHistory')}</p>
              </div>
            </div>
          </div>

          {isLoadingIncidents ? (
            <IncidentListSkeleton />
          ) : recentIncidents.length === 0 ? (
            <EmptyState
              icon={Activity}
              title={t('behavior.loading.noRecentIncidents')}
              message={t('behavior.loading.recentIncidentsMessage')}
            />
          ) : (
            <div className="space-y-3">
              {recentIncidents.map((incident) => {
                const styles = getSeverityStyles(incident.severity);
                return (
                  <div
                    key={incident.id}
                    className={cn(
                      'group flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.01] cursor-pointer hover:shadow-md',
                      styles.bg,
                      styles.border
                    )}
                  >
                    <div className={cn('flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-md', styles.badge)}>
                      {incident.initials}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate text-base mb-0.5">{incident.studentName}</div>
                      <div className={cn('text-sm font-semibold truncate', styles.text)}>{incident.incidentType}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">{incident.time}</span>
                        <span className="text-slate-300">•</span>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(incident.status)}
                          <span className="text-xs font-medium text-slate-600 capitalize">{incident.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className={cn('flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-md', styles.badge)}>
                        {incident.severity}
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all duration-300" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Leaderboards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performers */}
          <div className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Top Performers</h2>
                  <p className="text-sm text-slate-600">Students with excellent behavior</p>
                </div>
              </div>
              <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
            </div>

            {isLoadingIncidents ? (
              <LeaderboardSkeleton />
            ) : topStudents.length === 0 ? (
              <EmptyState
                icon={Award}
                title={t('behavior.loading.buildingLeaderboard')}
                message={t('behavior.loading.leaderboardMessage')}
              />
            ) : (
              <div className="space-y-3">
                {topStudents.map((student, index) => (
                  <div
                    key={student.id}
                    className={cn(
                      'group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 hover:scale-[1.02] cursor-pointer',
                      index === 0 && 'bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 shadow-md shadow-yellow-200/50',
                      index === 1 && 'bg-gradient-to-r from-slate-50 to-gray-50 border-2 border-slate-300 shadow-md shadow-slate-200/50',
                      index === 2 && 'bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-300 shadow-md shadow-orange-200/50',
                      index > 2 && 'bg-slate-50 border-2 border-slate-200 hover:border-emerald-300 hover:shadow-md'
                    )}
                  >
                    <div
                      className={cn(
                        'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg transition-transform duration-300 group-hover:scale-110',
                        index === 0 && 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-lg shadow-yellow-500/40',
                        index === 1 && 'bg-gradient-to-br from-slate-400 to-gray-500 text-white shadow-lg shadow-slate-500/40',
                        index === 2 && 'bg-gradient-to-br from-orange-400 to-amber-600 text-white shadow-lg shadow-orange-500/40',
                        index > 2 && 'bg-white text-slate-600 border-2 border-slate-300'
                      )}
                    >
                      {index < 3 ? <Star className="w-5 h-5" fill="currentColor" /> : index + 1}
                    </div>

                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                      {student.initials}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{student.name}</div>
                      <div className="text-xs text-slate-600">{student.class}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-600">{student.score}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider">Score</div>
                      </div>
                      {student.trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
                      {student.trend === 'down' && <TrendingDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attention Needed */}
          <div className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Needs Attention</h2>
                  <p className="text-sm text-slate-600">Students requiring support</p>
                </div>
              </div>
              <AlertTriangle className="w-6 h-6 text-orange-500 animate-pulse" />
            </div>

            {isLoadingIncidents ? (
              <LeaderboardSkeleton />
            ) : attentionNeeded.length === 0 ? (
              <EmptyState
                icon={Users}
                title={t('behavior.loading.allStudentsWell')}
                message={t('behavior.loading.allStudentsMessage')}
              />
            ) : (
              <div className="space-y-3">
                {attentionNeeded.map((student, index) => (
                  <div
                    key={student.id}
                    className="group flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 hover:border-orange-400 transition-all duration-300 hover:scale-[1.02] cursor-pointer hover:shadow-md"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 text-white flex items-center justify-center font-bold shadow-md transition-transform duration-300 group-hover:scale-110">
                      {index + 1}
                    </div>

                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                      {student.initials}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{student.name}</div>
                      <div className="text-xs text-slate-600">{student.class}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-lg font-bold text-orange-600">{student.score}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider">Incidents</div>
                      </div>
                      {student.trend === 'up' && <TrendingUp className="w-4 h-4 text-red-500" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
