"use client";

import Link from "next/link";
import { ArrowLeft,  TrendingUp, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function StudentHistoryPage() {
  const studentId = "2024-DH-09";

  // Mock data
  const student = {
    id: studentId,
    name: "Benjamin Harrison",
    studentId: "2024-DH-09",
    class: "Advanced Literature (Section B)",
    year: "Senior Year, Term 2",
    trustLevel: "Exceptional",
    attendanceRate: 98.4,
    attendanceTrend: 1.2,
    exitFrequency: 4,
    behaviorFlags: 0,
    trustVerifications: 12
  };

  const attendanceHistory = [
    { date: "Oct 24", status: "present" },
    { date: "Oct 23", status: "present" },
    { date: "Oct 22", status: "late" },
    { date: "Oct 21", status: "weekend" },
    { date: "Oct 20", status: "weekend" },
    { date: "Oct 19", status: "present" },
    { date: "Oct 18", status: "present" }
  ];

  const recentEvents = [
    {
      type: "attendance",
      date: "Today, 10:45 AM",
      description: "Present - Advanced Literature",
      status: "completed"
    },
    {
      type: "exit",
      date: "Oct 22, 2:15 PM",
      description: "Restroom Break - 8 minutes",
      status: "completed"
    },
    {
      type: "behavior",
      date: "Oct 19, 11:30 AM",
      description: "Peer Review - Volunteered to assist Section C",
      status: "positive"
    },
    {
      type: "late",
      date: "Oct 22, 10:32 AM",
      description: "Arrived 17 minutes late (Locker jam)",
      status: "excused"
    }
  ];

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

            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-zinc-200 flex items-center justify-center text-2xl font-bold text-zinc-600">
                BH
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-zinc-900">{student.name}</h1>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                    {student.trustLevel}
                  </span>
                </div>
                <p className="text-zinc-600">ID: {student.studentId}</p>
                <p className="text-zinc-600">{student.class}</p>
                <p className="text-sm text-zinc-500 mt-1">{student.year}</p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{student.attendanceRate}%</div>
                  <div className="text-xs text-zinc-600">Attendance</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{student.exitFrequency}</div>
                  <div className="text-xs text-zinc-600">Exits/Week</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Stats */}
            <div className="space-y-6">
              {/* Attendance Rate Card */}
              <div className="bg-white rounded-xl border-2 border-blue-200 p-6">
                <h3 className="text-sm font-medium text-zinc-700 mb-2">Attendance Rate</h3>
                <div className="text-4xl font-bold text-blue-600 mb-2">{student.attendanceRate}%</div>
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4" />
                  +{student.attendanceTrend}% from last 30 days
                </div>
                <div className="mt-4 pt-4 border-t border-zinc-200">
                  <div className="text-xs text-zinc-500 mb-2">GOAL: 95%</div>
                  <div className="w-full bg-zinc-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${student.attendanceRate}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Activity Frequency */}
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <h3 className="text-sm font-medium text-zinc-700 mb-4">Activity Frequency</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">Exit Logs</span>
                    <span className="font-medium text-zinc-900">{student.exitFrequency} / Week</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">Behavior Flags</span>
                    <span className="font-medium text-zinc-900">{student.behaviorFlags}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">Trust Verifications</span>
                    <span className="font-medium text-zinc-900">{student.trustVerifications}</span>
                  </div>
                </div>
              </div>

              {/* AI Insight */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5" />
                  <h3 className="font-semibold">AI Insight</h3>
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
                  <h3 className="text-lg font-bold text-zinc-900">Activity</h3>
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
                          {day.date.split(" ")[1]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-zinc-200 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-green-500" />
                    <span className="text-zinc-600">Present</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-red-500" />
                    <span className="text-zinc-600">Absent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-orange-500" />
                    <span className="text-zinc-600">Late</span>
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
                  <h3 className="text-lg font-bold text-zinc-900">Recent Classroom Logs</h3>
                  <button className="text-sm text-blue-600 hover:text-blue-700">
                    View Full History (124 more entries)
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
        </div>
      </div>
    </DashboardLayout>
  );
}
