"use client";

/**
 * Scanner Dock Demo Page
 * 
 * Interactive demonstration of the scanner dock component.
 * Shows all states and interactions in a controlled environment.
 * 
 * Use this page to:
 * - Test dock functionality
 * - Preview different states
 * - Verify responsive behavior
 * - Check accessibility
 */

import { useState, useEffect } from "react";
import { ScannerDock } from "@/features/scanner/components/dock/scanner-dock";
import { useScannerDock } from "@/hooks/use-scanner-dock";
import { createClient } from "@/lib/supabase/client";

export default function ScannerDockDemo() {
  const supabase = createClient();
  const [totalStudents, setTotalStudents] = useState(30);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch real student count from Supabase
  useEffect(() => {
    loadStudentCount();
  }, []);

  const loadStudentCount = async () => {
    try {
      // Get the current user's school
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsLoading(false);
        return;
      }

      const { data: userData } = await supabase
        .from('users')
        .select('school_id')
        .eq('id', user.id)
        .single() as { data: { school_id: string } | null; error: any };

      if (userData?.school_id) {
        // Count students in the school
        const { count } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('school_id', userData.school_id)
          .eq('is_active', true);

        setTotalStudents(count || 30);
      }
    } catch (error) {
      console.error('Error loading student count:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Use the dock hook
  const dock = useScannerDock({
    initialMode: "single",
    totalStudents,
    onBack: () => {
      console.log("Back pressed");
      alert("Back button pressed");
    },
    onOpenStudentList: () => {
      console.log("Student list opened");
      alert("Student list opened");
    },
    onComplete: () => {
      console.log("Session completed");
      alert(`Session completed! ${dock.scannedCount}/${totalStudents} students scanned`);
    },
    onOpenMenu: () => {
      console.log("Menu opened");
      alert("Menu opened");
    },
    enableHaptics: true
  });

  // Demo controls
  const [showControls, setShowControls] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900">
      {/* Header */}
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-700 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
          Scanner Dock Demo
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Interactive preview of the scanner dock component
        </p>
      </div>

      {/* Main content area */}
      <div className="p-6 pb-32">
        {/* Status display */}
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Current state card */}
          <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg border border-zinc-200 dark:border-zinc-700">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
              Current State
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">
                  Scanning Mode
                </p>
                <p className="text-xl font-bold text-purple-600 dark:text-purple-400 capitalize">
                  {dock.mode}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">
                  Progress
                </p>
                <p className="text-xl font-bold text-green-600 dark:text-green-400">
                  {dock.scannedCount}/{dock.totalCount}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">
                  Completion
                </p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {dock.completionPercentage}%
                </p>
              </div>
              
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">
                  Can Complete
                </p>
                <p className={`text-xl font-bold ${dock.canComplete ? "text-green-600 dark:text-green-400" : "text-zinc-400 dark:text-zinc-600"}`}>
                  {dock.canComplete ? "Yes" : "No"}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-6">
              <div className="h-2 bg-zinc-100 dark:bg-zinc-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500 ease-out"
                  style={{ width: `${dock.completionPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Demo controls */}
          {showControls && (
            <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg border border-zinc-200 dark:border-zinc-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
                  Demo Controls
                </h2>
                <button
                  onClick={() => setShowControls(false)}
                  className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  Hide
                </button>
              </div>
              
              <div className="space-y-4">
                {/* Scanned count controls */}
                <div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                    Scanned Students
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => dock.setScannedCount(Math.max(0, dock.scannedCount - 1))}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 active:scale-95 transition-all"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => dock.setScannedCount(Math.min(totalStudents, dock.scannedCount + 1))}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 active:scale-95 transition-all"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => dock.setScannedCount(Math.min(totalStudents, dock.scannedCount + 5))}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 active:scale-95 transition-all"
                    >
                      +5
                    </button>
                    <button
                      onClick={() => dock.setScannedCount(0)}
                      className="px-4 py-2 bg-zinc-500 text-white rounded-lg font-medium hover:bg-zinc-600 active:scale-95 transition-all"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => dock.setScannedCount(totalStudents)}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 active:scale-95 transition-all"
                    >
                      Complete
                    </button>
                  </div>
                </div>

                {/* Mode controls */}
                <div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                    Scanning Mode
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => dock.setMode("single")}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        dock.mode === "single"
                          ? "bg-purple-500 text-white"
                          : "bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      Single Mode
                    </button>
                    <button
                      onClick={() => dock.setMode("multi")}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        dock.mode === "multi"
                          ? "bg-purple-500 text-white"
                          : "bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      Multi Mode
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!showControls && (
            <button
              onClick={() => setShowControls(true)}
              className="w-full py-3 bg-white dark:bg-zinc-800 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium transition-all"
            >
              Show Demo Controls
            </button>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
            <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
              How to Test
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• Use demo controls to simulate scanning students</li>
              <li>• Tap the mode toggle to switch between single/multi</li>
              <li>• Try the student list button to see progress</li>
              <li>• Complete button enables after scanning at least one student</li>
              <li>• Back button shows confirmation when session is active</li>
              <li>• Test on different screen sizes and orientations</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Scanner Dock Component */}
      <ScannerDock
        mode={dock.mode}
        onModeChange={dock.setMode}
        scannedCount={dock.scannedCount}
        totalCount={dock.totalCount}
        canComplete={dock.canComplete}
        onBack={dock.handleBack}
        onOpenStudentList={dock.handleOpenStudentList}
        onComplete={dock.handleComplete}
        onOpenMenu={dock.handleOpenMenu}
      />
    </div>
  );
}
