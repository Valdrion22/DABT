"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, CheckCircle, XCircle, Ban } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { StudentStatus } from "@/lib/api/history/types";
import { useTranslation } from "@/lib/i18n";

interface SessionDetail {
  id: string;
  date: string;
  time: string;
  period: number;
  subject: string;
  class: string;
  location: string;
  method: string;
  duration: number;
  teacher: {
    name: string;
    id: string;
  };
  students: StudentStatus[];
  edits: { timestamp: string; editor: string; change: string; reason?: string }[];
  scanDetails: {
    totalScans: number;
    scanDuration: string;
    scanMethod: string;
    deviceUsed: string;
    scanQuality: string;
  };
  behaviorEvents: { student: string; type: string; points: number }[];
  exitEvents: { student: string; destination: string; duration: number; returned: boolean }[];
}

const getStatusIcon = (status: StudentStatus["status"]) => {
  switch (status) {
    case "present":
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    case "absent":
      return <XCircle className="w-5 h-5 text-red-600" />;
    case "late":
      return <Clock className="w-5 h-5 text-orange-600" />;
    case "no-card":
      return <Ban className="w-5 h-5 text-zinc-600" />;
  }
};

function SessionDetailsContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  const { t, language } = useLanguage();
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const loadSessionDetail = async () => {
    if (!sessionId) return;
    
    setIsLoading(true);
    
    try {
      // Fetch scan session with related data
      const { data: scanSession, error: sessionError } = await supabase
        .from('scan_sessions')
        .select(`
          *,
          users!scan_sessions_teacher_id_fkey (
            id,
            full_name_en,
            full_name_ar
          )
        `)
        .eq('id', sessionId)
        .single() as { data: any; error: any };

      if (sessionError) throw sessionError;
      if (!scanSession) return;

      // Fetch attendance logs for this session
      const { data: logs, error: logsError } = await supabase
        .from('attendance_logs')
        .select(`
          *,
          students (
            id,
            student_id_number,
            full_name_en,
            full_name_ar
          )
        `)
        .eq('session_id', sessionId);

      if (logsError) throw logsError;

      // Fetch exit requests for students in this session
      const studentIds = (logs || []).map((log: any) => log.student_id).filter(Boolean);
      const { data: exits } = studentIds.length > 0 ? await supabase
        .from('exit_requests')
        .select(`
          *,
          students ( full_name_en, full_name_ar ),
          exit_destinations ( name_en, name_ar )
        `)
        .in('student_id', studentIds)
        .gte('requested_at', scanSession.started_at)
        : { data: [] };

      // Fetch behavior incidents for this session
      const { data: behaviors } = studentIds.length > 0 ? await supabase
        .from('behavior_incidents')
        .select(`
          *,
          students ( full_name_en, full_name_ar )
        `)
        .in('student_id', studentIds)
        .gte('incident_time', scanSession.started_at)
        : { data: [] };

      // Transform data
      const students: StudentStatus[] = (logs || []).map((log: any) => ({
        id: log.student_id?.toString() || log.id,
        name: log.students?.full_name_en || log.students?.full_name_ar || 'Unknown',
        studentId: log.students?.student_id_number || 'N/A',
        status: log.status as StudentStatus['status'],
        arrivalTime: log.scanned_at ? new Date(String(log.scanned_at)).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        }) : undefined,
        classification: log.status === 'late' ? `Unexcused - ${log.late_minutes || 0} min late` : 
                       log.status === 'present' ? 'On-time' : undefined,
        notificationSent: false,
        notificationStatus: undefined
      }));

      const teacher = scanSession.users;

      const sessionDetail: SessionDetail = {
        id: scanSession.id,
        date: new Date(String(scanSession.session_date)).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        time: new Date(String(scanSession.started_at)).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        period: scanSession.period_number || 0,
        subject: scanSession.subject || 'Unknown Subject',
        class: scanSession.grade && scanSession.section ? `Grade ${scanSession.grade}-${scanSession.section}` : 'Unknown Class',
        location: scanSession.room || scanSession.location || 'Unknown Location',
        method: scanSession.scan_mode === 'multi' ? 'QR Sweep' : 'Manual',
        duration: scanSession.ended_at 
          ? Math.round((new Date(String(scanSession.ended_at)).getTime() - new Date(String(scanSession.started_at)).getTime()) / 60000)
          : 75,
        teacher: {
          name: teacher?.full_name_en || teacher?.full_name_ar || 'Unknown Teacher',
          id: scanSession.teacher_id
        },
        students,
        edits: [],
        scanDetails: {
          totalScans: scanSession.total_students || students.length,
          scanDuration: '45 seconds',
          scanMethod: scanSession.scan_mode === 'multi' ? 'Multi-card sweep' : 'Single scan',
          deviceUsed: 'Mobile Device',
          scanQuality: 'Excellent'
        },
        behaviorEvents: (behaviors || []).map((b: any) => ({
          student: b.students?.full_name_en || b.students?.full_name_ar || 'Unknown',
          type: b.incident_type || 'Behavior',
          points: b.type === 'positive' ? 5 : -5
        })),
        exitEvents: (exits || []).map((e: any) => ({
          student: e.students?.full_name_en || e.students?.full_name_ar || 'Unknown',
          destination: e.exit_destinations?.name_en || e.exit_destinations?.name_ar || 'Unknown',
          duration: e.actual_duration_minutes || e.expected_duration_minutes || 0,
          returned: !!e.returned_at
        }))
      };

      setSession(sessionDetail);
    } catch (error) {

      console.error('Error loading session detail:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessionId) {
      loadSessionDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const statusCounts = session ? {
    present: session.students.filter((s) => s.status === "present").length,
    absent: session.students.filter((s) => s.status === "absent").length,
    late: session.students.filter((s) => s.status === "late").length,
    noCard: session.students.filter((s) => s.status === "no-card").length
  } : { present: 0, absent: 0, late: 0, noCard: 0 };

  if (!session && !isLoading) {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-600">{t.historyDetails?.sessionNotFound}</p>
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
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-6 w-20 bg-zinc-200 rounded" />
                  <div className="h-4 w-32 bg-zinc-100 rounded" />
                </div>
                <div className="h-8 w-64 bg-zinc-200 rounded mb-2" />
                <div className="h-4 w-48 bg-zinc-100 rounded" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="bg-white border-2 border-zinc-200 rounded-xl p-4 animate-pulse">
                    <div className="h-8 w-16 bg-zinc-200 rounded mb-2" />
                    <div className="h-4 w-20 bg-zinc-100 rounded" />
                  </div>
                ))}
              </div>
            </>
          ) : session ? (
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

            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                {t.attendance?.period.toUpperCase()} {session.period}
              </span>
              <span className="text-sm text-zinc-500">{session.date}</span>
            </div>

            <h1 className="text-3xl font-bold text-zinc-900">{session.subject}</h1>
            <p className="text-zinc-600 mt-1">{session.class}</p>
          </div>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
            <div className="text-3xl font-bold text-green-600">{statusCounts.present}</div>
            <div className="text-sm text-green-700 mt-1">{t.attendance?.present}</div>
            <div className="text-xs text-green-600 mt-0.5">
              {session.students.length > 0 ? Math.round((statusCounts.present / session.students.length) * 100) : 0}%
            </div>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <div className="text-3xl font-bold text-red-600">{statusCounts.absent}</div>
            <div className="text-sm text-red-700 mt-1">{t.attendance?.absent}</div>
            <div className="text-xs text-red-600 mt-0.5">
              {session.students.length > 0 ? Math.round((statusCounts.absent / session.students.length) * 100) : 0}%
            </div>
          </div>

          <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4">
            <div className="text-3xl font-bold text-orange-600">{statusCounts.late}</div>
            <div className="text-sm text-orange-700 mt-1">{t.attendance?.late}</div>
            <div className="text-xs text-orange-600 mt-0.5">
              {session.students.length > 0 ? Math.round((statusCounts.late / session.students.length) * 100) : 0}%
            </div>
          </div>

          <div className="bg-zinc-50 border-2 border-zinc-200 rounded-xl p-4">
            <div className="text-3xl font-bold text-zinc-600">{statusCounts.noCard}</div>
            <div className="text-sm text-zinc-700 mt-1">No-Card</div>
            <div className="text-xs text-zinc-600 mt-0.5">{t.scanner?.manualMode}</div>
          </div>

          <div className="bg-white border-2 border-zinc-200 rounded-xl p-4">
            <div className="text-3xl font-bold text-zinc-900">{session.duration}</div>
            <div className="text-sm text-zinc-700 mt-1">{t.time?.minutesAgo}</div>
            <div className="text-xs text-zinc-600 mt-0.5">{session.method}</div>
          </div>
          </div>

          {/* Student Roster */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h2 className="text-xl font-bold text-zinc-900 mb-4">{t.historyDetails?.studentRoster}</h2>

          <div className="space-y-2">
            {session.students.map((student) => (
              <div
                key={student.id}
                className="flex items-center gap-4 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
              >
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 font-medium">
                  {String(student.name).split(" ").map((n: string) => n[0]).join("")}
                </div>

                {/* Student Info */}
                <div className="flex-1">
                  <div className="font-medium text-zinc-900">{student.name}</div>
                  <div className="text-sm text-zinc-500">ID: {student.studentId}</div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  {getStatusIcon(student.status)}
                  <span className="font-medium text-zinc-900 capitalize">{student.status}</span>
                </div>

                {/* Details */}
                <div className="text-sm text-zinc-600">
                  {student.arrivalTime && <div>Arrived: {student.arrivalTime}</div>}
                  {student.classification && (
                    <div className="text-orange-600">{student.classification}</div>
                  )}
                  {student.witnesses && (
                    <div className="text-zinc-500">
                      Witnessed by: {student.witnesses.join(", ")}
                    </div>
                  )}
                  {student.notificationSent && (
                    <div className="text-green-600">{student.notificationStatus}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
          </div>

          {/* Session Context */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Behavior Events */}
          {session.behaviorEvents.length > 0 && (
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <h3 className="text-lg font-bold text-zinc-900 mb-4">{t.historyDetails?.behaviorEvents}</h3>
              <div className="space-y-3">
                {session.behaviorEvents.map((event, idx) => (
                  <div key={idx} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="font-medium text-zinc-900">{event.student}</div>
                    <div className="text-sm text-zinc-600 mt-1">{event.type}</div>
                    <div className="text-sm text-green-600 mt-1">+{event.points} Points</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exit Events */}
          {session.exitEvents.length > 0 && (
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <h3 className="text-lg font-bold text-zinc-900 mb-4">{t.historyDetails?.exitEvents}</h3>
              <div className="space-y-3">
                {session.exitEvents.map((event, idx) => (
                  <div key={idx} className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="font-medium text-zinc-900">{event.student}</div>
                    <div className="text-sm text-zinc-600 mt-1">{event.destination}</div>
                    <div className="text-sm text-zinc-600 mt-1">
                      {event.duration} min • {event.returned ? "Returned" : "Not returned"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>

          {/* Edit History */}
          {session.edits.length > 0 && (
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <h3 className="text-lg font-bold text-zinc-900 mb-4">{t.historyDetails?.editHistory}</h3>
              <div className="space-y-2">
                {session.edits.map((edit, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm">
                    <span className="text-zinc-500">{edit.timestamp}</span>
                    <span className="text-zinc-600">{edit.editor}</span>
                    <span className="text-zinc-900">{edit.change}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}

export default function SessionDetailsPage() {
  const { t, language } = useLanguage();
  
  return (
    <Suspense fallback={
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">{t.common?.loading}</p>
          </div>
        </div>
      </>
    }>
      <SessionDetailsContent />
    </Suspense>
  );
}
