"use client";

import Link from "next/link";
import { ArrowLeft, Users, ArrowRight, AlertCircle, TrendingUp, Calendar } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function ClassReviewPage() {
  // Mock data
  const classReview = {
    className: "Advanced Humanities II",
    section: "Section 402",
    date: "Thursday, October 24, 2024",
    attendance: {
      rate: 96.4,
      present: 27,
      absent: 1,
      late: 0,
      total: 28
    },
    periods: [
      {
        period: "P1",
        name: "Morning Seminar",
        time: "08:30 AM — 09:45 AM",
        status: "optimal",
        exitCount: 3
      },
      {
        period: "P2",
        name: "Lab & Critical Review",
        time: "10:00 AM — 11:15 AM",
        status: "elevated_exits",
        exitCount: 5,
        alert: "Cluster of 5 hallway requests within 10 minutes. Suggests a possible distraction in the main corridor."
      },
      {
        period: "P3",
        name: "Afternoon Capstone",
        time: "01:00 PM — 02:15 PM",
        status: "in_progress",
        progress: 62
      }
    ],
    exits: [
      {
        student: "Marcus Wright",
        destination: "Restroom",
        duration: 8,
        status: "completed"
      },
      {
        student: "Elena Rossi",
        destination: "School Library",
        duration: 22,
        status: "overdue"
      }
    ],
    behaviorEvents: [
      {
        student: "Aris Thorne",
        type: "Leadership Merit",
        points: 5
      }
    ],
    trustVerifications: [
      {
        student: "Jordan Peterson",
        witnesses: ["Janice (TA)", "Mark B."],
        period: "P1"
      }
    ]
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
            <div className="text-xs font-medium text-zinc-500 mb-2">ATTENDANCE</div>
            <div className="text-4xl font-bold text-blue-600 mb-1">
              {classReview.attendance.rate}%
            </div>
            <div className="text-sm text-zinc-600">
              {classReview.attendance.present}/{classReview.attendance.total} Students
            </div>
          </div>

          <div className="bg-white rounded-xl border-2 border-purple-200 p-6">
            <div className="text-xs font-medium text-zinc-500 mb-2">TOTAL EXITS</div>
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
            <div className="text-sm text-zinc-600">Requires Review</div>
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
          <h2 className="text-xl font-bold text-zinc-900 mb-4">Class Roster Status</h2>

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
              <h3 className="text-lg font-bold">Live Event Feed</h3>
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
    </DashboardLayout>
  );
}
