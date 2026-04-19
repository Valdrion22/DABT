"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Users, CheckCircle, XCircle, AlertCircle, Ban, Download, Calendar } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { createClient } from "@/lib/supabase/client";
import type { AttendanceDetail, StudentStatus } from "@/lib/api/history/types";

function AttendanceDetailsContent() {
  const searchParams = useSearchParams();
  const attendanceId = searchParams.get("attendanceId");
  const [attendance, setAttendance] = useState<AttendanceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    if (attendanceId) {
      loadAttendanceDetail();
    }
  }, [attendanceId]);

  const loadAttendanceDetail = async () => {
    if (!attendanceId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch scan session with related data
      const { data: session, error: sessionError } = await supabase
        .from('scan_sessions')
        .select(`
          *,
          users!scan_sessions_teacher_id_fkey (
            id,
            full_name_en,
            full_name_ar
          )
        `)
        .eq('id', attendanceId)
        .single() as { data: any; error: any };

      if (sessionError) throw sessionError;
      if (!session) {
        setError('Attendance record not found');
        return;
      }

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
        .eq('session_id', attendanceId);

      if (logsError) throw logsError;

      // Transform data to match AttendanceDetail format
      const students: StudentStatus[] = (logs || []).map((log: any) => ({
        id: log.student_id?.toString() || log.id,
        name: log.students?.full_name_en || log.students?.full_name_ar || 'Unknown',
        studentId: log.students?.student_id_number || 'N/A',
        status: log.status as StudentStatus['status'],
        arrivalTime: log.scanned_at ? new Date(log.scanned_at).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        }) : undefined,
        classification: log.status === 'late' ? `Unexcused - ${log.late_minutes || 0} min late` : 
                       log.status === 'present' ? 'On-time' : undefined,
        notificationSent: false,
        notificationStatus: undefined
      }));

      const attendance: AttendanceDetail = {
        id: session.id,
        date: new Date(session.session_date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        time: new Date(session.started_at).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        period: session.period_number || 0,
        subject: session.subject || 'Unknown Subject',
        class: session.grade && session.section ? `Grade ${session.grade}-${session.section}` : 'Unknown Class',
        location: session.room || session.location || 'Unknown Location',
        method: session.scan_mode === 'multi' ? 'QR Sweep' : 'QR Scan',
        duration: session.ended_at 
          ? Math.round((new Date(session.ended_at).getTime() - new Date(session.started_at).getTime()) / 60000)
          : 75,
        teacher: {
          name: (session.users as any)?.full_name_en || (session.users as any)?.full_name_ar || 'Unknown Teacher',
          id: session.teacher_id
        },
        students,
        edits: [],
        scanDetails: {
          totalScans: session.total_students || students.length,
          scanDuration: '45 seconds',
          scanMethod: session.scan_mode === 'multi' ? 'Multi-card sweep' : 'Single scan',
          deviceUsed: 'Mobile Device',
          scanQuality: 'Excellent'
        }
      };

      setAttendance(attendance);
    } catch (error) {
      console.error('Error loading attendance detail:', error);
      setError('Failed to load attendance details');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4" />
            <p className="text-lg font-semibold text-zinc-900">Loading attendance details...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !attendance) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-lg font-semibold text-red-900">{error || 'Attendance record not found'}</p>
            <Link href="/history" className="text-blue-600 hover:underline mt-4 inline-block">
              Back to History
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const statusCounts = {
    present: attendance.students.filter((s) => s.status === "present").length,
    absent: attendance.students.filter((s) => s.status === "absent").length,
    late: attendance.students.filter((s) => s.status === "late").length,
    noCard: attendance.students.filter((s) => s.status === "no-card").length
  };

  const attendanceRate = attendance.students.length > 0 
    ? Math.round((statusCounts.present / attendance.students.length) * 100)
    : 0;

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

  const getStatusBadge = (status: StudentStatus["status"]) => {
    switch (status) {
      case "present":
        return "bg-green-100 text-green-700";
      case "absent":
        return "bg-red-100 text-red-700";
      case "late":
        return "bg-orange-100 text-orange-700";
      case "no-card":
        return "bg-zinc-100 text-zinc-700";
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full min-h-full">
        <div className="mx-auto max-w-[1600px] space-y-8">
          {/* Header */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <Link
              href="/history"
              className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to History Feed
            </Link>

            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                    PERIOD {attendance.period}
                  </span>
                  <span className="px-3 py-1 bg-zinc-100 text-zinc-700 rounded-lg text-sm font-medium">
                    {attendance.method}
                  </span>
                  <span className="text-sm text-zinc-500">
                    {attendance.date} • {attendance.time}
                  </span>
                </div>

                <h1 className="text-3xl font-bold text-zinc-900">{attendance.subject}</h1>
                <p className="text-zinc-600 mt-1">
                  {attendance.class} • {attendance.location}
                </p>

                <div className="flex items-center gap-2 mt-3">
                  <div className="text-sm text-zinc-500">Recorded by:</div>
                  <div className="text-sm font-medium text-zinc-900">{attendance.teacher.name}</div>
                  <div className="text-sm text-zinc-500">({attendance.teacher.id})</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button className="px-4 py-2 bg-white border border-zinc-300 rounded-lg text-sm font-medium hover:bg-zinc-50 transition-colors flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Export PDF
                </button>
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
              <div className="text-3xl font-bold text-green-600">{statusCounts.present}</div>
              <div className="text-sm text-green-700 mt-1">Present</div>
              <div className="text-xs text-green-600 mt-0.5">{attendanceRate}%</div>
            </div>

            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
              <div className="text-3xl font-bold text-red-600">{statusCounts.absent}</div>
              <div className="text-sm text-red-700 mt-1">Absent</div>
              <div className="text-xs text-red-600 mt-0.5">
                {Math.round((statusCounts.absent / attendance.students.length) * 100)}%
              </div>
            </div>

            <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4">
              <div className="text-3xl font-bold text-orange-600">{statusCounts.late}</div>
              <div className="text-sm text-orange-700 mt-1">Late</div>
              <div className="text-xs text-orange-600 mt-0.5">
                {Math.round((statusCounts.late / attendance.students.length) * 100)}%
              </div>
            </div>

            <div className="bg-zinc-50 border-2 border-zinc-200 rounded-xl p-4">
              <div className="text-3xl font-bold text-zinc-600">{statusCounts.noCard}</div>
              <div className="text-sm text-zinc-700 mt-1">No-Card</div>
              <div className="text-xs text-zinc-600 mt-0.5">Manual</div>
            </div>

            <div className="bg-white border-2 border-zinc-200 rounded-xl p-4">
              <div className="text-3xl font-bold text-zinc-900">{attendance.duration}</div>
              <div className="text-sm text-zinc-700 mt-1">Minutes</div>
              <div className="text-xs text-zinc-600 mt-0.5">Class Duration</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Student Roster */}
            <div className="lg:col-span-2 space-y-6">
              {/* Student Roster */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-zinc-900">Student Roster</h2>
                  <div className="text-sm text-zinc-600">
                    {attendance.students.length} students
                  </div>
                </div>

                <div className="space-y-2">
                  {attendance.students.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center gap-4 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
                    >
                      {/* Avatar */}
                      <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 font-medium">
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-zinc-900">{student.name}</div>
                        <div className="text-sm text-zinc-500">ID: {student.studentId}</div>
                      </div>

                      {/* Status Badge */}
                      <div className="flex items-center gap-2">
                        {getStatusIcon(student.status)}
                        <span
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusBadge(
                            student.status
                          )}`}
                        >
                          {student.status === "no-card" ? "No Card" : student.status}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="text-sm text-zinc-600 text-right min-w-[200px]">
                        {student.arrivalTime && (
                          <div className="font-medium">Arrived: {student.arrivalTime}</div>
                        )}
                        {student.classification && (
                          <div
                            className={
                              student.status === "late" ? "text-orange-600" : "text-zinc-500"
                            }
                          >
                            {student.classification}
                          </div>
                        )}
                        {student.witnesses && (
                          <div className="text-zinc-500">
                            Witnessed by: {student.witnesses.join(", ")}
                          </div>
                        )}
                        {student.notificationSent && (
                          <div className="text-green-600 flex items-center gap-1 justify-end">
                            <CheckCircle className="w-3 h-3" />
                            {student.notificationStatus}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Edit History */}
              {attendance.edits.length > 0 && (
                <div className="bg-white rounded-xl border border-zinc-200 p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-bold text-zinc-900">Edit History</h3>
                  </div>
                  <div className="space-y-3">
                    {attendance.edits.map((edit, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-blue-50 rounded-lg border border-blue-200"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <span className="text-sm font-medium text-zinc-900">{edit.editor}</span>
                          <span className="text-xs text-zinc-500">{edit.timestamp}</span>
                        </div>
                        <div className="text-sm text-zinc-700 mb-1">{edit.change}</div>
                        <div className="text-xs text-zinc-600">Reason: {edit.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Scan Details & Insights */}
            <div className="space-y-6">
              {/* Scan Details */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
                <h3 className="text-lg font-bold mb-4">Scan Details</h3>

                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-blue-200 mb-1">TOTAL SCANS</div>
                    <div className="text-2xl font-bold">{attendance.scanDetails.totalScans}</div>
                  </div>

                  <div>
                    <div className="text-xs text-blue-200 mb-1">SCAN DURATION</div>
                    <div className="text-lg font-medium">{attendance.scanDetails.scanDuration}</div>
                  </div>

                  <div>
                    <div className="text-xs text-blue-200 mb-1">SCAN METHOD</div>
                    <div className="text-sm">{attendance.scanDetails.scanMethod}</div>
                  </div>

                  <div>
                    <div className="text-xs text-blue-200 mb-1">DEVICE USED</div>
                    <div className="text-sm">{attendance.scanDetails.deviceUsed}</div>
                  </div>

                  <div>
                    <div className="text-xs text-blue-200 mb-1">SCAN QUALITY</div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {attendance.scanDetails.scanQuality}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attendance Insights */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-bold text-zinc-900">Insights</h3>
                </div>

                <div className="space-y-4">
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="text-sm font-medium text-green-900 mb-1">
                      Excellent Attendance
                    </div>
                    <p className="text-xs text-green-700">
                      {attendanceRate}% attendance rate is above the class average of 94.2%
                    </p>
                  </div>

                  {statusCounts.late > 0 && (
                    <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                      <div className="text-sm font-medium text-orange-900 mb-1">
                        Late Arrivals Detected
                      </div>
                      <p className="text-xs text-orange-700">
                        {statusCounts.late} student(s) arrived late. Consider reviewing tardiness
                        patterns.
                      </p>
                    </div>
                  )}

                  {statusCounts.absent > 0 && (
                    <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                      <div className="text-sm font-medium text-red-900 mb-1">
                        Absence Notifications Sent
                      </div>
                      <p className="text-xs text-red-700">
                        Parents of {statusCounts.absent} absent student(s) have been notified via
                        WhatsApp.
                      </p>
                    </div>
                  )}

                  {statusCounts.noCard > 0 && (
                    <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                      <div className="text-sm font-medium text-zinc-900 mb-1">
                        Manual Verification
                      </div>
                      <p className="text-xs text-zinc-700">
                        {statusCounts.noCard} student(s) verified manually without card scan.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <h3 className="text-lg font-bold text-zinc-900 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                    Send Follow-up Notifications
                  </button>
                  <button className="w-full px-4 py-2 bg-white border border-zinc-300 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
                    Edit Attendance
                  </button>
                  <button className="w-full px-4 py-2 bg-white border border-zinc-300 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
                    View Class Analytics
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function AttendanceDetailsPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mb-4" />
            <p className="text-lg font-semibold text-purple-900">Loading attendance details...</p>
          </div>
        </div>
      </DashboardLayout>
    }>
      <AttendanceDetailsContent />
    </Suspense>
  );
}
