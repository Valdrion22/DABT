"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, TrendingUp, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

interface StudentInfo {
  id: string;
  name: string;
  studentId: string;
  class: string;
  year: string;
  trustLevel: string;
  attendanceRate: number;
  attendanceTrend: number;
  exitFrequency: number;
  behaviorFlags: number;
  trustVerifications: number;
}

interface AttendanceDay {
  date: string;
  status: string;
}

interface RecentEvent {
  type: string;
  date: string;
  description: string;
  status: string;
}

export default function StudentHistoryPage() {
  const searchParams = useSearchParams();
  const studentId = searchParams.get('studentId');
  const { t, language } = useLanguage();
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceDay[]>([]);
  const [recentEvents, setRecentEvents] = useState<RecentEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const loadStudentHistory = async () => {
    if (!studentId) return;
    
    setIsLoading(true);
    setError(null);
    
    const studentIdNum = parseInt(studentId, 10);
    
    try {
      // Fetch student info
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('id', studentIdNum)
        .single() as { data: any; error: any };

      if (studentError) throw studentError;
      if (!studentData) {
        setError(t.historyDetails?.sessionNotFound);
        return;
      }

      // Fetch attendance logs for the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data: attendanceLogs } = await supabase
        .from('attendance_logs')
        .select(`
          *,
          scan_sessions ( session_date )
        `)
        .eq('student_id', studentIdNum)
        .gte('scanned_at', thirtyDaysAgo.toISOString())
        .order('scanned_at', { ascending: false });

      // Fetch exit requests
      const { data: exitRequests } = await supabase
        .from('exit_requests')
        .select('*')
        .eq('student_id', studentIdNum)
        .order('requested_at', { ascending: false })
        .limit(10);

      // Fetch behavior incidents
      const { data: behaviorIncidents } = await supabase
        .from('behavior_incidents')
        .select('*')
        .eq('student_id', studentIdNum)
        .order('incident_time', { ascending: false })
        .limit(10);

      // Calculate attendance rate
      const totalDays = (attendanceLogs || []).length;
      const presentDays = (attendanceLogs || []).filter((log: any) => log.status === 'present').length;
      const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

      // Build attendance history (last 7 days)
      const history: AttendanceDay[] = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const dayOfWeek = date.getDay();
        
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          history.push({ date: dateStr, status: 'weekend' });
        } else {
          const log = (attendanceLogs || []).find((l: any) => {
            const logDate = new Date(String(l.scanned_at)).toDateString();
            return logDate === date.toDateString();
          });
          history.push({ 
            date: dateStr, 
            status: log ? (log as any).status : 'absent' 
          });
        }
      }

      // Build recent events
      const events: RecentEvent[] = [];
      
      (attendanceLogs || []).slice(0, 3).forEach((log: any) => {
        events.push({
          type: 'attendance',
          date: new Date(String(log.scanned_at)).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
          description: `${log.status.charAt(0).toUpperCase() + log.status.slice(1)} - Class`,
          status: log.status === 'present' ? 'completed' : log.status
        });
      });

      (exitRequests || []).slice(0, 2).forEach((exit: any) => {
        events.push({
          type: 'exit',
          date: new Date(String(exit.requested_at)).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
          description: `Exit to destination - ${exit.expected_duration_minutes || 0} minutes`,
          status: exit.returned_at ? 'completed' : 'pending'
        });
      });

      (behaviorIncidents || []).slice(0, 2).forEach((incident: any) => {
        events.push({
          type: 'behavior',
          date: new Date(String(incident.incident_time)).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
          description: incident.description || incident.incident_type || 'Behavior incident',
          status: incident.type === 'positive' ? 'positive' : 'alert'
        });
      });

      // Sort events by date
      events.sort((a, b) => new Date(String(b.date)).getTime() - new Date(String(a.date)).getTime());

      const studentDataTyped = studentData as any;
      const studentInfo: StudentInfo = {
        id: studentDataTyped.id.toString(),
        name: studentDataTyped.full_name_en || studentDataTyped?.full_name_ar || 'Unknown',
        studentId: studentDataTyped.student_id_number || 'N/A',
        class: studentDataTyped.grade && studentDataTyped.section ? `Grade ${studentDataTyped.grade}-${studentDataTyped.section}` : 'Unknown Class',
        year: 'Current Term',
        trustLevel: Number(studentDataTyped.risk_score ?? 0) && Number(studentDataTyped.risk_score ?? 0) < 0.3 ? 'Exceptional' : 
                    Number(studentDataTyped.risk_score ?? 0) && Number(studentDataTyped.risk_score ?? 0) < 0.6 ? 'Good' : 'Needs Attention',
        attendanceRate,
        attendanceTrend: 0,
        exitFrequency: (exitRequests || []).length,
        behaviorFlags: (behaviorIncidents || []).filter((b: any) => b.type === 'negative').length,
        trustVerifications: 0
      };

      setStudent(studentInfo);
      setAttendanceHistory(history.reverse());
      setRecentEvents(events);
    } catch (error) {

      console.error('Error loading student history:', error);
      setError(t.messages?.loadError);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      loadStudentHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "bg-green-500";
      case "absent":
        return "bg-red-500";
      case "late":
        return "bg-orange-500";
      case "weekend":
        return "bg-zinc-200";
      default:
        return "bg-zinc-300";
    }
  };

  if (error || (!student && !isLoading)) {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-lg font-semibold text-red-900">{error || t.historyDetails?.sessionNotFound}</p>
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
          {isLoading ? (
            <>
              {/* Skeleton Loading */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-pulse">
                <div className="h-4 w-40 bg-zinc-200 rounded mb-4" />
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-full bg-zinc-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-8 w-64 bg-zinc-200 rounded" />
                    <div className="h-4 w-48 bg-zinc-100 rounded" />
                    <div className="h-4 w-56 bg-zinc-100 rounded" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="h-16 w-20 bg-zinc-200 rounded" />
                    <div className="h-16 w-20 bg-zinc-200 rounded" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
          {/* Header */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.common?.back}
            </Link>

            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-zinc-200 flex items-center justify-center text-2xl font-bold text-zinc-600">
                BH
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-zinc-900">{student?.name || 'Unknown'}</h1>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                    {student?.trustLevel || 'N/A'}
                  </span>
                </div>
                <p className="text-zinc-600">ID: {student?.studentId}</p>
                <p className="text-zinc-600">{student?.class}</p>
                <p className="text-sm text-zinc-500 mt-1">{student?.year}</p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{student?.attendanceRate}%</div>
                  <div className="text-xs text-zinc-600">{t.attendance?.title}</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{student?.exitFrequency}</div>
                  <div className="text-xs text-zinc-600">{t.historyDetails?.exitLogs}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Stats */}
            <div className="space-y-6">
              {/* Attendance Rate Card */}
              <div className="bg-white rounded-xl border-2 border-blue-200 p-6">
                <h3 className="text-sm font-medium text-zinc-700 mb-2">{t.historyDetails?.attendanceRate}</h3>
                <div className="text-4xl font-bold text-blue-600 mb-2">{student?.attendanceRate}%</div>
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4" />
                  +{student?.attendanceTrend}% from last 30 days
                </div>
                <div className="mt-4 pt-4 border-t border-zinc-200">
                  <div className="text-xs text-zinc-500 mb-2">GOAL: 95%</div>
                  <div className="w-full bg-zinc-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${student?.attendanceRate || 0}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Activity Frequency */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <h3 className="text-sm font-medium text-zinc-700 mb-4">{t.historyDetails?.activityFrequency}</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">{t.historyDetails?.exitLogs}</span>
                    <span className="font-medium text-zinc-900">{student?.exitFrequency} {t.historyDetails?.perWeek}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">{t.historyDetails?.behaviorFlags}</span>
                    <span className="font-medium text-zinc-900">{student?.behaviorFlags}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">{t.historyDetails?.trustVerifications}</span>
                    <span className="font-medium text-zinc-900">{student?.trustVerifications}</span>
                  </div>
                </div>
              </div>

              {/* AI Insight */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5" />
                  <h3 className="font-semibold">{t.historyDetails?.aiInsight}</h3>
                </div>
                <p className="text-sm text-blue-100">
                  Consistent focus but high activity frequency during afternoons. Matches high
                  cognitive load periods. Recommended: 5min break at 2:00 PM.
                </p>
              </div>
            </div>

            {/* Right Column - Timeline */}
            <div className="lg:col-span-2 space-y-6">
              {/*View */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-zinc-900">{t.dashboard?.recentActivity}</h3>
                  <div className="text-sm text-zinc-600">October 2023</div>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
                    <div key={day} className="text-center text-xs font-medium text-zinc-500 pb-2">
                      {day}
                    </div>
                  ))}

                  {attendanceHistory.map((day, idx) => (
                    <div key={idx} className="aspect-square">
                      <div
                        className={`w-full h-full rounded-lg ${getStatusColor(
                          day.status
                        )} flex items-center justify-center`}
                      >
                        <span className="text-xs font-medium text-white">
                          {String(day.date).split(" ")[1]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-zinc-200 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-green-500" />
                    <span className="text-zinc-600">{t.historyDetails?.present}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-red-500" />
                    <span className="text-zinc-600">{t.historyDetails?.absent}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-orange-500" />
                    <span className="text-zinc-600">{t.historyDetails?.late}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-zinc-200" />
                    <span className="text-zinc-600">Weekend</span>
                  </div>
                </div>
              </div>

              {/* Recent Events */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-zinc-900">{t.historyDetails?.recentClassroomLogs}</h3>
                  <button className="text-sm text-blue-600 hover:text-blue-700">
                    {t.historyDetails?.viewFullHistory} (124 {t.historyDetails?.moreEntries})
                  </button>
                </div>

                <div className="space-y-3">
                  {recentEvents.map((event, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-zinc-900">{event.type}</span>
                          {event.status === "positive" && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                              Insight
                            </span>
                          )}
                          {event.status === "excused" && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                              Excused
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-zinc-600">{event.description}</p>
                        <p className="text-xs text-zinc-500 mt-1">{event.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
