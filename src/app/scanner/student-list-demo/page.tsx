"use client";

import { useState, useEffect } from "react";
import { StudentListOverlay } from "@/features/scanner/components/overlays/student-list-overlay";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { apiService, type Student } from "@/lib/services/api.service";

export default function StudentListDemoPage() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // TODO: Replace with actual school UUID from user session
        const roster = await apiService.getStudentsByClass('00000000-0000-0000-0000-000000000001', 10, "7");
        const withInitialStatus = roster.map((s) => ({
          ...s,
          attendance_status: ("absent" as const),
        }));
        if (!cancelled) setStudents(withInitialStatus);
      } catch (e) {
        console.error("Failed to load students for demo overlay", e);
        if (!cancelled) setStudents([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Expose helper functions to window for console access
  useEffect(() => {
    (window as any).markAllPresent = () => {
      setStudents(prev => prev.map(s => ({ ...s, attendance_status: "present" as const })));
      console.log("✅ All students marked as present");
    };
    
    (window as any).markAllAbsent = () => {
      setStudents(prev => prev.map(s => ({ ...s, attendance_status: "absent" as const })));
      console.log("❌ All students marked as absent");
    };

    console.log("📚 Student List Demo - Console Helpers:");
    console.log("  markAllPresent() - Mark all 38 students as present");
    console.log("  markAllAbsent()  - Mark all 38 students as absent");

    return () => {
      delete (window as any).markAllPresent;
      delete (window as any).markAllAbsent;
    };
  }, []);

  const handleMarkPresent = (student: Student) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === student.id ? { ...s, attendance_status: "present" } : s
      )
    );
    setShowOverlay(false);
  };

  const handleMarkAbsent = (
    student: Student,
    verificationStudents: Student[]
  ) => {
    console.log("Marking absent with verification:", {
      student: student.full_name_ar,
      verifiers: verificationStudents.map((s) => s.full_name_ar),
      verifierCount: verificationStudents.length,
    });

    setStudents((prev) =>
      prev.map((s) =>
        s.id === student.id ? { ...s, attendance_status: "absent" } : s
      )
    );
    setShowOverlay(false);
  };

  const stats = {
    total: students.length,
    present: students.filter((s) => s.attendance_status === "present").length,
    absent: students.filter((s) => s.attendance_status === "absent").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 mb-2">
            Student List Demo
          </h1>
          <p className="text-lg text-zinc-600">
            Interactive attendance marking with QR verification
          </p>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {stats.total}
              </div>
              <div className="text-sm text-zinc-600">Total Students</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">
                {stats.present}
              </div>
              <div className="text-sm text-zinc-600">Present</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-red-600 mb-2">
                {stats.absent}
              </div>
              <div className="text-sm text-zinc-600">Absent</div>
            </div>
          </div>
        </div>

        {/* Open Button */}
        <div className="flex justify-center">
          <Button
            onClick={() => setShowOverlay(true)}
            className="h-16 px-8 bg-purple-600 hover:bg-purple-700 text-white text-lg font-semibold rounded-2xl shadow-lg"
          >
            <Users className="h-6 w-6 mr-3" />
            Open Student List
          </Button>
        </div>

        {/* Instructions */}
        <div className="mt-12 bg-white rounded-3xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-zinc-900 mb-4">
            How It Works
          </h2>
          <div className="space-y-4 text-zinc-700">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <p className="font-semibold mb-1">Tap a student card</p>
                <p className="text-sm text-zinc-600">
                  The card expands to show action buttons
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <p className="font-semibold mb-1">Choose action</p>
                <p className="text-sm text-zinc-600">
                  If absent → "Scan QR" to mark present
                  <br />
                  If present → "Verify" to mark absent
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <p className="font-semibold mb-1">QR Verification</p>
                <p className="text-sm text-zinc-600">
                  Present: Scan student's QR code
                  <br />
                  Absent: Scan 2 verification QR codes (auto-selected students)
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <p className="font-semibold mb-1">Real-time update</p>
                <p className="text-sm text-zinc-600">
                  Attendance status updates immediately after successful scan
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-zinc-900 mb-3">
              ✨ Key Features
            </h3>
            <ul className="space-y-2 text-sm text-zinc-700">
              <li>• Smooth animated transitions</li>
              <li>• NativeDelete interaction pattern</li>
              <li>• Real-time search filtering</li>
              <li>• Attendance statistics</li>
              <li>• Auto-selected verification students</li>
            </ul>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-zinc-900 mb-3">
              🎯 Verification Logic
            </h3>
            <ul className="space-y-2 text-sm text-zinc-700">
              <li>• X & Y auto-selected via algorithm</li>
              <li>• Least absent students chosen</li>
              <li>• Extensible for future logic</li>
              <li>• Sequential scan requirement</li>
              <li>• Progress indicator</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {showOverlay && (
        <StudentListOverlay
          students={students}
          onClose={() => setShowOverlay(false)}
          onMarkPresent={handleMarkPresent}
          onMarkAbsent={handleMarkAbsent}
        />
      )}
    </div>
  );
}
