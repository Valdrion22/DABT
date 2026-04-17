'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DevStudentPicker } from './dev-student-picker';
import type { Student } from '@/lib/scanner/types';

interface DevPanelProps {
  students: Student[];
  onScanStudent: (studentId: string) => void;
  onAutoScanAll: () => void;
  onRandomError: () => void;
  urlParams: Record<string, string>;
  consoleLogsEnabled: boolean;
  onToggleConsoleLogs: () => void;
}

/**
 * Dev Mode Panel
 * 
 * Collapsible panel for development/testing
 * - Student picker dropdown
 * - Auto-scan all button
 * - Random error simulation
 * - URL params display
 * - Console logging toggle
 */
export function DevPanel({
  students,
  onScanStudent,
  onAutoScanAll,
  onRandomError,
  urlParams,
  consoleLogsEnabled,
  onToggleConsoleLogs,
}: DevPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const handleScanSelected = () => {
    if (selectedStudentId) {
      onScanStudent(selectedStudentId);
    }
  };

  return (
    <div className="fixed bottom-20 left-0 right-0 z-50 pointer-events-none">
      <div className="container mx-auto px-4 pointer-events-auto">
        <div className="max-w-md mx-auto">
          {/* Dev Mode Indicator */}
          <div className="flex justify-center mb-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-red-500/90 px-4 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              DEV MODE
            </div>
          </div>

          {/* Collapsible Panel */}
          <motion.div
            initial={false}
            animate={{ height: isExpanded ? 'auto' : '48px' }}
            className="overflow-hidden rounded-2xl bg-white/95 shadow-xl backdrop-blur-md border border-zinc-200"
          >
            {/* Header */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-zinc-50 transition-colors"
            >
              <span className="text-sm font-semibold text-zinc-900">
                Developer Tools
              </span>
              <motion.svg
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="h-5 w-5 text-zinc-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </motion.svg>
            </button>

            {/* Content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-4 pb-4 space-y-4"
                >
                  {/* Student Picker */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-2">
                      Select Student
                    </label>
                    <DevStudentPicker
                      students={students}
                      selectedId={selectedStudentId}
                      onSelect={setSelectedStudentId}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleScanSelected}
                      disabled={!selectedStudentId}
                      className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Scan Selected
                    </button>
                    <button
                      onClick={onAutoScanAll}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Auto-scan All
                    </button>
                  </div>

                  <button
                    onClick={onRandomError}
                    className="w-full px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Simulate Random Error
                  </button>

                  {/* URL Params Display */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-2">
                      URL Parameters
                    </label>
                    <div className="rounded-lg bg-zinc-100 p-3 text-xs font-mono text-zinc-700 max-h-32 overflow-y-auto">
                      {Object.entries(urlParams).length > 0 ? (
                        Object.entries(urlParams).map(([key, value]) => (
                          <div key={key} className="mb-1">
                            <span className="text-purple-600">{key}</span>
                            <span className="text-zinc-400">=</span>
                            <span className="text-zinc-900">{value}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-zinc-500">No parameters</div>
                      )}
                    </div>
                  </div>

                  {/* Console Logs Toggle */}
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-zinc-700">
                      Console Logs
                    </label>
                    <button
                      onClick={onToggleConsoleLogs}
                      className={`
                        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                        ${consoleLogsEnabled ? 'bg-purple-600' : 'bg-zinc-300'}
                      `}
                    >
                      <span
                        className={`
                          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                          ${consoleLogsEnabled ? 'translate-x-6' : 'translate-x-1'}
                        `}
                      />
                    </button>
                  </div>

                  {/* Stats */}
                  <div className="pt-2 border-t border-zinc-200">
                    <div className="text-xs text-zinc-500 space-y-1">
                      <div>Total Students: {students.length}</div>
                      <div>
                        Present: {students.filter(s => s.status === 'present').length}
                      </div>
                      <div>
                        Absent: {students.filter(s => s.status === 'absent').length}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
