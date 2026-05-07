"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Users, ArrowRight, AlertCircle, TrendingUp, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

interface ClassReview {
  className: string;
  section: string;
  date: string;
  attendance: {
    rate: number;
    present: number;
    absent: number;
    late: number;
    total: number;
  };
  periods: {
    period: string;
    name: string;
    time: string;
    status: string;
    exitCount?: number;
    alert?: string;
    progress?: number;
  }[];
  exits: {
    student: string;
    destination: string;
    duration: number;
    status: string;
  }[];
  behaviorEvents: {
    student: string;
    type: string;
    points: number;
  }[];
  trustVerifications: {
    student: string;
    witnesses: string[];
    period: string;
  }[];
}

export default function ClassReviewPage() {
  const searchParams = useSearchParams();
  const classId = searchParams.get('classId');
  const { t, language } = useTranslation();
  const [classReview, setClassReview] = useState<ClassReview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    loadClassReview();
  }, [classId]);

  const loadClassReview = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Fetch today's scan sessions
      const { data: sessions, error: sessionsError } = await supabase
        .from('attendance_sessions')
        .select(`
          *,
          users!scan_sessions_teacher_id_fkey ( full_name_en, full_name_ar )
        `)
        .eq('attendance_date', today)
        .order('started_at', { ascending: true }) as { data: any[]; error: any };

      if (sessionsError) throw sessionsError;

      // Fetch today's exit requests
      const { data: exits } = await supabase
        .from('exit_requests')
        .select(`
          *,
          students ( full_name_en, full_name_ar ),
          exit_destinations ( name_en, name_ar )
        `)
        .gte('requested_at', `${today}T00:00:00`)
        .lt('requested_at', `${today}T23:59:59`);

      // Fetch today's behavior incidents
      const { data: behaviors } = await supabase
        .from('behavior_records')
        .select(`
          *,
          students ( full_name_en, full_name_ar )
        `)
        .gte('incident_time', `${today}T00:00:00`)
        .lt('incident_time', `${today}T23:59:59`);

      // Calculate attendance stats
      const allLogs: any[] = [];
      for (const session of (sessions || [])) {
        const { data: logs } = await supabase
          .from('attendance_records')
          .select('*')
          .eq('session_id', (session as any).id);
        allLogs.push(...(logs || []));
      }

      const present = allLogs.filter((l) => l.status === 'present').length;
      const absent = allLogs.filter((l) => l.status === 'absent').length;
      const late = allLogs.filter((l) => l.status === 'late').length;
      const total = allLogs.length;
      const rate = total > 0 ? Math.round((present / total) * 100) : 0;

      // Build periods data
      const periods = (sessions || []).map((session, idx: number) => {
        const sessionData = session as any;
        const sessionExits = (exits || []).filter((e) => {
          const exitData = e as any;
          const exitTime = new Date(String(exitData.requested_at));
          const sessionStart = new Date(String(sessionData.started_at));
          const sessionEnd = sessionData.ended_at ? new Date(String(sessionData.ended_at)) : new Date();
          return exitTime >= sessionStart && exitTime <= sessionEnd;
        });

        const isComplete = sessionData.status === 'completed';
        const inProgress = sessionData.status === 'active';
        
        return {
          period: `P${sessionData.period_number || idx + 1}`,
          name: sessionData.subject || 'Class Session',
          time: `${new Date(String(sessionData.started_at)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} — ${sessionData.ended_at ? new Date(String(sessionData.ended_at)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'Ongoing'}`,
          status: inProgress ? 'in_progress' : sessionExits.length > 3 ? 'elevated_exits' : 'optimal',
          exitCount: sessionExits.length,
          alert: sessionExits.length > 3 ? `High exit frequency: ${sessionExits.length} requests this period.` : undefined,
          progress: inProgress ? Math.round((Date.now() - new Date(String(sessionData.started_at)).getTime()) / 60000) : undefined
        };
      });

      // Build exits data
      const exitsData = (exits || []).map((exit) => {
        const exitData = exit as any;
        return {
          student: exitData.students?.full_name_en || exitData.students?.full_name_ar || 'Unknown',
          destination: exitData.exit_destinations?.name_en || exitData.exit_destinations?.name_ar || 'Unknown',
          duration: exitData.actual_duration_minutes || exitData.expected_duration_minutes || 0,
          status: exitData.status === 'overdue' ? 'overdue' : exitData.returned_at ? 'completed' : 'pending'
        };
      });

      // Build behavior events
      const behaviorData = (behaviors || []).map((b) => {
        const behaviorData = b as any;
        return {
          student: behaviorData.students?.full_name_en || behaviorData.students?.full_name_ar || 'Unknown',
          type: behaviorData.incident_type || 'Behavior',
          points: behaviorData.type === 'positive' ? 5 : -5
        };
      });

      const firstSession = sessions?.[0] as any;
      const review: ClassReview = {
        className: firstSession?.subject || 'Class Review',
        section: firstSession?.grade && firstSession?.section ? `Grade ${firstSession.grade}-${firstSession.section}` : 'Today',
        date: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        attendance: { rate, present, absent, late, total },
        periods,
        exits: exitsData,
        behaviorEvents: behaviorData,
        trustVerifications: []
      };

      setClassReview(review);
    } catch (error) {

      console.error('Error loading class review:', error);
      setError(t.messages?.loadError);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4" />
            <p className="text-lg font-semibold text-zinc-900">{t.teacher?.loadingClassReview}</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !classReview) {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-lg font-semibold text-red-900">{error || t.messages?.noData}</p>
            <Link href="/dashboard/history" className="text-blue-600 hover:underline mt-4 inline-block">
              {t.common?.back}
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="w-full min-h-full">
        <div className="mx-auto max-w-[1600px] space-y-8">
          {/* Header */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.common?.back}
            </Link>

            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                {classReview.section}
              </span>
              <span className="text-sm text-zinc-500">{classReview.date}</span>
            </div>

            <h1 className="text-3xl font-bold text-zinc-900">{classReview.className}</h1>
          </div>
          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border-2 border-blue-200 p-6">
            <div className="text-xs font-medium text-zinc-500 mb-2">{t.attendance?.title?.toUpperCase() ?? 'ATTENDANCE'}</div>
            <div className="text-4xl font-bold text-blue-600 mb-1">
              {classReview.attendance.rate}%
            </div>
            <div className="text-sm text-zinc-600">
              {classReview.attendance.present}/{classReview.attendance.total} {t.students?.title}
            </div>
          </div>

          <div className="bg-white rounded-xl border-2 border-purple-200 p-6">
            <div className="text-xs font-medium text-zinc-500 mb-2">{t.historyDetails?.totalExits}</div>
            <div className="text-4xl font-bold text-purple-600 mb-1">
              {classReview.exits.length}
            </div>
            <div className="text-sm text-zinc-600">Avg 4min dwell</div>
          </div>

          <div className="bg-white rounded-xl border-2 border-red-200 p-6">
            <div className="text-xs font-medium text-zinc-500 mb-2">FLAGS</div>
            <div className="text-4xl font-bold text-red-600 mb-1">
              {classReview.behaviorEvents.length}
            </div>
            <div className="text-sm text-zinc-600">{t.historyDetails?.requiresReview}</div>
          </div>
          </div>

          {/* Period-by-Period Timeline */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-900">Period-by-Period Timeline</h2>
            <Link href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Full Log →
            </Link>
          </div>

          <div className="space-y-4">
            {classReview.periods.map((period) => (
              <div
                key={period.period}
                className={`p-4 rounded-xl border-2 ${
                  period.status === "optimal"
                    ? "border-green-200 bg-green-50"
                    : period.status === "elevated_exits"
                    ? "border-orange-200 bg-orange-50"
                    : "border-blue-200 bg-blue-50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white border-2 border-zinc-300 flex items-center justify-center font-bold text-zinc-700">
                      {period.period}
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900">{period.name}</div>
                      <div className="text-sm text-zinc-600">{period.time}</div>
                      {period.exitCount !== undefined && period.exitCount > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <Users className="w-4 h-4 text-zinc-500" />
                          <span className="text-sm text-zinc-600">
                            {period.exitCount} recorded exits
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {period.status === "in_progress" ? (
                    <div className="text-right">
                      <div className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm font-medium mb-2">
                        IN PROGRESS
                      </div>
                      <div className="text-sm text-zinc-600">{period.progress}% Time Elapsed</div>
                      <div className="w-32 bg-white/50 rounded-full h-2 mt-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${period.progress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        period.status === "optimal"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {period.status === "optimal" ? "OPTIMAL" : "ELEVATED EXITS"}
                    </span>
                  )}
                </div>

                {period.alert && (
                  <div className="mt-4 p-3 bg-orange-100 rounded-lg border border-orange-200 flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-orange-800">{period.alert}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          </div>

          {/* Class Roster Status */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h2 className="text-xl font-bold text-zinc-900 mb-4">{t.historyDetails?.classRosterStatus}</h2>

          <div className="space-y-2">
            <div className="flex items-center gap-4 p-3 rounded-lg border border-zinc-200">
              <div className="w-10 h-10 rounded-full bg-zinc-200" />
              <div className="flex-1">
                <div className="font-medium text-zinc-900">Aris Thorne</div>
                <div className="text-sm text-zinc-500">Present • On-time</div>
              </div>
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg border border-zinc-200">
              <div className="w-10 h-10 rounded-full bg-zinc-200" />
              <div className="flex-1">
                <div className="font-medium text-zinc-900">Elena Rossi</div>
                <div className="text-sm text-zinc-500">Late • 12 min</div>
              </div>
              <div className="w-3 h-3 rounded-full bg-orange-500" />
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg border border-zinc-200">
              <div className="w-10 h-10 rounded-full bg-zinc-200" />
              <div className="flex-1">
                <div className="font-medium text-zinc-900">Marcus Wright</div>
                <div className="text-sm text-zinc-500">Absent • Unexcused</div>
              </div>
              <div className="w-3 h-3 rounded-full bg-red-500" />
            </div>
          </div>

          <button className="w-full mt-4 py-2 border border-zinc-300 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
            VIEW FULL ATTENDANCE
          </button>
          </div>

          {/* Live Event Feed */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <h3 className="text-lg font-bold">{t.historyDetails?.liveEventFeed}</h3>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-white/10 rounded-lg backdrop-blur">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">
                      Aris Thorne checked out for Resource Room at 10:45 AM.
                    </div>
                    <div className="text-xs text-blue-200 mt-1">HALL PASS</div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-white/10 rounded-lg backdrop-blur">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">
                      Elena Rossi earned a Trust Token for collaboration.
                    </div>
                    <div className="text-xs text-blue-200 mt-1">BEHAVIOR</div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-white/10 rounded-lg backdrop-blur">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-400" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">
                      High exit frequency detected for Table Group 4.
                    </div>
                    <div className="text-xs text-blue-200 mt-1">SYSTEM FLAG</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
