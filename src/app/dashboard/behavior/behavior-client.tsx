'use client';
/* eslint-disable react-hooks/preserve-manual-memoization */

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Plus, ChevronRight, RefreshCw, BarChart3, Activity, Award, Target, AlertTriangle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import type { Database } from '@/types/database.types';
import { useTranslation } from '@/lib/i18n';
import { BehaviorStats } from '@/features/behavior/components/dashboard/behavior-stats';
import { IncidentList } from '@/features/behavior/components/dashboard/incident-list';
import { IncidentChart } from '@/features/behavior/components/dashboard/incident-chart';
import { StudentLeaderboard } from '@/features/behavior/components/dashboard/student-leaderboard';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type Student = Database['public']['Tables']['students']['Row'];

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
  const { t, isRTL } = useTranslation();
  const [selectedView, setSelectedView] = useState<'overview' | 'incidents' | 'analytics'>('overview');

  useUnifiedRealtime({
    schoolId: session?.schoolId ?? '',
    userId: session?.userId ?? '',
    role: session?.role ?? 'teacher',
  });

  // Use React Query for client-side caching and real-time updates
  const { data: incidents = initialIncidents, isLoading: isLoadingIncidents } = useQuery({
    queryKey: ['behavior-incidents', session?.schoolId],
    queryFn: async () => {
      if (!session?.schoolId) return initialIncidents;
      
      const supabase = createClient();
      const { data, error } = await supabase
        .from('behavior_records')
        .select('*')
        .eq('school_id', session.schoolId)
        .order('incident_time', { ascending: false })
        .limit(100);
      
      if (error) {
        console.error('Error fetching incidents:', error);
        return initialIncidents;
      }
      
      return (data || initialIncidents) as typeof initialIncidents;
    },
    initialData: initialIncidents,
    // Use global cache config (60 min)
    refetchInterval: false,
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
      
      return (data || initialStudents) as typeof initialStudents;
    },
    initialData: initialStudents,
    // Use global cache config (60 min)
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['behavior-incidents'] });
    queryClient.invalidateQueries({ queryKey: ['students'] });
  };

  // Calculate statistics
  const activeIncidents = useMemo(
    () => incidents.filter((i) => i.status === 'open').length,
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

  const avgResponseTime = useMemo(() => {
    const resolvedWithTime = incidents.filter(
      (i) => i.resolution_status === 'resolved' && i.resolved_at && i.incident_time
    );
    if (resolvedWithTime.length === 0) return '0m';
    
    const totalMinutes = resolvedWithTime.reduce((sum, i) => {
      const start = new Date(String(i.incident_time)).getTime();
      const end = new Date(i.resolved_at!).getTime();
      return sum + (end - start) / (1000 * 60);
    }, 0);
    
    const avg = Math.round(totalMinutes / resolvedWithTime.length);
    if (avg < 60) return `${avg}m`;
    return `${Math.round(avg / 60)}h`;
  }, [incidents]);

  // Get incident type statistics
  const violationStats: ViolationStat[] = useMemo(() => {
    const incidentTypes = incidents.reduce((acc, incident) => {
      const type = incident.incident_type;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = incidents.length || 1;
    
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
      .map(([type, count]): ViolationStat => ({
        type: type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
        count: Number(count),
        percentage: Math.round((Number(count) / total) * 100),
        color: colorMap[type] || 'bg-slate-500',
        icon: iconMap[type] || '📌',
      }))
      .sort((a, b) => b.count - a.count);

    return stats.slice(0, 6);
  }, [incidents]);

  // Get recent incidents
  const recentIncidents: BehaviorRecord[] = useMemo(() => {
    return incidents.slice(0, 20).map((incident) => {
      const student = students.find((s) => String(s.id) === String(incident.student_id));
      if (!student) return null;
      const timeAgo = getTimeAgo(new Date(String(incident.incident_time)));

      const severityMap: Record<string, number> = { level_1: 1, level_2: 2, level_3: 3 };
      const severity = severityMap[String(incident.severity_level)] || 1;

      const fullName = student?.full_name_ar || 'Unknown Student';
      const nameParts = String(fullName).split(' ');
      const initials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);
      const shortName = nameParts.length >= 2 ? `${nameParts[0]} ${nameParts[1]}` : nameParts[0];

      return {
        id: String(incident.id),
        studentName: shortName,
        initials,
        incidentType: incident.incident_type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
        time: timeAgo,
        severity,
        status: incident.resolution_status || 'pending',
        type: incident.type || 'violation',
      };
    }).filter((item): item is BehaviorRecord => item !== null);
  }, [incidents, students]);

  // Calculate top performing students
  const topStudents: LeaderboardStudent[] = useMemo(() => {
    // Only show students who have behavior records (Level 2 or 3 positive behaviors)
    const studentsWithBehavior = students.filter((student) => {
      const studentIncidents = incidents.filter(
        (i) => String(i.student_id) === String(student.id) && 
        i.type === 'positive' && 
        (i.severity_level === 'level_2' || i.severity_level === 'level_3')
      );
      return studentIncidents.length > 0;
    });

    // If no students have behavior records, return empty array
    if (studentsWithBehavior.length === 0) {
      return [];
    }

    const sortedStudents = [...studentsWithBehavior]
      .sort((a, b) => Number(a.risk_score ?? 0) - Number(b.risk_score ?? 0))
      .map((student) => {
        const fullName = String(student.full_name_ar ?? "");
        const nameParts = String(fullName).split(' ');
        const initials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);
        const shortName = nameParts.length >= 2 ? `${nameParts[0]} ${nameParts[1]}` : nameParts[0];
        const score = Math.round((1 - Number(student.risk_score ?? 0)) * 100);

        return {
          id: student.id,
          name: shortName,
          initials,
          score,
          trend: 'stable' as 'up' | 'down' | 'stable',
          class: `Grade ${student.grade}/${student.section}`,
        };
      });

    // If all students have score 100, return empty array (don't show anyone)
    const allPerfect = sortedStudents.every((s) => s.score === 100);
    if (allPerfect) {
      return [];
    }

    return sortedStudents;
  }, [students, incidents]);

  // Calculate students needing attention
  const attentionNeeded: LeaderboardStudent[] = useMemo(() => {
    const studentIncidentCounts = incidents.reduce((acc, incident) => {
      const key = String(incident.student_id);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return [...students]
      .map((student) => ({
        student,
        incidentCount: studentIncidentCounts[String(student.id)] || 0,
      }))
      .filter((item) => item.incidentCount > 0)
      .sort((a, b) => b.incidentCount - a.incidentCount)
      .slice(0, 3)
      .map((item, index) => {
        const fullName = String(item.student.full_name_ar ?? "");
        const nameParts = String(fullName).split(' ');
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

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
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
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">
                    {t.behavior.title} {t.nav.dashboard}
                  </p>
                  <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">
                    {isRTL ? 'إدارة السلوك' : 'Behavior Management'}
                  </h1>
                </div>
              </div>
              
              <button
                onClick={handleRefresh}
                disabled={isLoadingIncidents}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                title={t.common.refresh}
              >
                <RefreshCw className={cn("w-5 h-5 text-white", isLoadingIncidents && "animate-spin")} />
              </button>
            </div>

            <p className="text-white/90 text-lg mb-8 max-w-2xl">
              {isRTL ? 'تتبع الحوادث، احتفل بالتقدم، وعزز السلوك الإيجابي في مدرستك.' : 'Track incidents, celebrate progress, and foster positive behavior across your school.'}
            </p>

            {/* Action Button */}
            <button
              onClick={() => router.push('/dashboard/behavior/new?step=0')}
              className="group relative overflow-hidden bg-white hover:bg-white text-purple-600 rounded-[24px] px-8 py-6 shadow-2xl hover:shadow-white/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
            >
              <div className="relative flex items-center gap-4">
                <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/40 group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                  <Plus className="w-8 h-8 text-white" strokeWidth={3} />
                </div>
                <div className="text-left flex-1">
                  <h3 className="text-2xl font-bold text-slate-900 mb-0.5">{t.behavior.newIncident}</h3>
                  <p className="text-sm text-slate-600">{isRTL ? 'توثيق السلوك بسرعة' : 'Document behavior quickly'}</p>
                </div>
                <ChevronRight className={`w-6 h-6 text-purple-600 group-hover:translate-x-1 transition-transform duration-300 flex-shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
              </div>
            </button>
          </div>
        </section>

        {/* Stats Section */}
        <BehaviorStats
          activeIncidents={activeIncidents}
          resolvedIncidents={resolvedIncidents}
          positiveIncidents={positiveIncidents}
          negativeIncidents={negativeIncidents}
          resolutionRate={resolutionRate}
          avgResponseTime={avgResponseTime}
          isLoading={isLoadingIncidents}
        />

        {/* View Tabs */}
        <div className="flex gap-2 bg-white/80 backdrop-blur-xl rounded-2xl p-2 shadow-sm border border-white/60">
          {(['overview', 'incidents', 'analytics'] as const).map((view) => (
            <button
              key={view}
              onClick={() => setSelectedView(view)}
              className={cn(
                'flex-1 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300',
                selectedView === view
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30'
                  : 'text-slate-600 hover:bg-slate-50'
              )}
            >
              {isRTL 
                ? (view === 'overview' ? 'نظرة عامة' : view === 'incidents' ? 'الحوادث' : 'التحليلات')
                : (view.charAt(0).toUpperCase() + view.slice(1))
              }
            </button>
          ))}
        </div>

        {/* Content Based on Selected View */}
        {selectedView === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Incident Chart */}
            <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{t.dashboard.incidentBreakdown}</h2>
                  <p className="text-sm text-slate-600">{t.dashboard.mostCommonBehaviors}</p>
                </div>
              </div>
              <IncidentChart data={violationStats} isLoading={isLoadingIncidents} />
            </section>

            {/* Recent Activity */}
            <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{t.dashboard.recentActivity}</h2>
                  <p className="text-sm text-slate-600">{t.dashboard.latestIncidents}</p>
                </div>
              </div>
              <IncidentList 
                incidents={recentIncidents.slice(0, 5)} 
                isLoading={isLoadingIncidents}
                onIncidentClick={(id) => console.log('View incident:', id)}
              />
            </section>

            {/* Top Performers */}
            <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{t.dashboard.topPerformers}</h2>
                    <p className="text-sm text-slate-600">{t.dashboard.excellentBehavior}</p>
                  </div>
                </div>
                <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
              </div>
              <StudentLeaderboard 
                students={topStudents} 
                title={t.dashboard.topPerformers}
                type="top"
                isLoading={isLoadingIncidents}
              />
            </section>

            {/* Attention Needed */}
            <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{t.dashboard.needsAttention}</h2>
                    <p className="text-sm text-slate-600">{t.dashboard.studentsRequiringSupport}</p>
                  </div>
                </div>
                <AlertTriangle className="w-6 h-6 text-orange-500 animate-pulse" />
              </div>
              <StudentLeaderboard 
                students={attentionNeeded} 
                title={t.dashboard.needsAttention}
                type="attention"
                isLoading={isLoadingIncidents}
              />
            </section>
          </div>
        )}

        {selectedView === 'incidents' && (
          <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">All Incidents</h2>
                <p className="text-sm text-slate-600">Complete incident history</p>
              </div>
            </div>
            <IncidentList 
              incidents={recentIncidents} 
              isLoading={isLoadingIncidents}
              onIncidentClick={(id) => console.log('View incident:', id)}
            />
          </section>
        )}

        {selectedView === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 md:p-8 shadow-lg border border-white/60 lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Detailed Analytics</h2>
                  <p className="text-sm text-slate-600">Comprehensive behavior insights</p>
                </div>
              </div>
              <IncidentChart data={violationStats} isLoading={isLoadingIncidents} />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

