'use client';

import { motion } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';
import type { Student, Violation, SeverityLevel } from './types';

interface Props {
  student: Student;
  violation: Violation;
  severity: SeverityLevel;
  notes: string;
  onSubmit: () => void;
  onBack: () => void;
}

export function BehaviorWizardStep4({ student, violation, severity, notes, onSubmit, onBack }: Props) {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header - Floating */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <div className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-2xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5 text-zinc-700" />
            </button>
            <div className="text-center">
              <div className="text-sm font-semibold text-zinc-900">Record Behavior</div>
              <div className="text-xs text-zinc-500 font-medium">Step 4 of 4</div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-xs font-bold text-purple-700">75 Points</span>
            </div>
          </div>
          {/* Progress Bar */}
          <div className="h-1.5 bg-zinc-100">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
              initial={{ width: '75%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide pt-32">
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-4 md:py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 md:space-y-6"
            suppressHydrationWarning
          >
            <div className="text-center mb-4">
              <h1 className="text-xl md:text-2xl font-bold text-zinc-900">Confirm & submit</h1>
              <p className="text-sm md:text-base text-zinc-600 mt-1">Review before submitting</p>
            </div>

            {/* Summary Card */}
            <div className="p-4 md:p-6 rounded-2xl md:rounded-[20px] bg-white border-2 border-zinc-200 space-y-3 md:space-y-4">
              <div className="flex justify-between items-start py-2 md:py-3 border-b border-zinc-100">
                <span className="text-xs md:text-sm text-zinc-600">Student</span>
                <div className="text-right">
                  <div className="font-semibold text-sm md:text-base text-zinc-900" dir="rtl">{student.nameAr}</div>
                  <div className="text-xs md:text-sm text-zinc-500">{student.name}</div>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 md:py-3 border-b border-zinc-100">
                <span className="text-xs md:text-sm text-zinc-600">Violation</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm md:text-base text-zinc-900">{violation.label}</span>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 md:py-3 border-b border-zinc-100">
                <span className="text-xs md:text-sm text-zinc-600">Severity</span>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: `${severity.color}20`,
                      color: severity.color,
                    }}
                  >
                    {severity.badge}
                  </span>
                  <span className="font-semibold text-sm md:text-base text-zinc-900">{severity.label}</span>
                </div>
              </div>

              <div className="flex justify-between items-start py-2 md:py-3 border-b border-zinc-100">
                <span className="text-xs md:text-sm text-zinc-600">Notes</span>
                <span className="font-medium text-sm md:text-base text-zinc-900 text-right max-w-[60%]" dir="rtl">
                  {notes || <span className="text-zinc-400 font-normal">None</span>}
                </span>
              </div>

              <div className="flex justify-between items-start py-2 md:py-3">
                <span className="text-xs md:text-sm text-zinc-600">Context</span>
                <span className="font-medium text-xs md:text-sm text-zinc-900 text-right">
                  Period 2 · Arabic Language · Room 207
                </span>
              </div>
            </div>

            {/* Points Reward Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-[16px] bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0">
                <div className="w-4 h-4 rounded-full bg-white" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-purple-900 mb-1">
                  +25 Thank You Points for submitting this incident
                </div>
                <div className="text-xs text-purple-700 leading-relaxed">
                  Pattern detected: 3 incidents in 14 days across 3 teachers. Admin will be automatically notified.
                </div>
              </div>
            </motion.div>

            {/* Warning for Level 3 */}
            {severity.level === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="p-4 rounded-[16px] bg-red-50 border border-red-200 flex items-start gap-3"
              >
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-red-900 mb-1">
                    Level 3 Escalation
                  </div>
                  <div className="text-xs text-red-700 leading-relaxed">
                    This will trigger immediate admin notification and start the escalation timer. Principal must respond within 24 hours.
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="sticky bottom-0 bg-white/80 backdrop-blur-xl border-t border-zinc-200/50 p-4 md:p-6"
      >
        <div className="max-w-2xl mx-auto flex items-center gap-3 md:gap-4">
          <button
            onClick={onBack}
            className="px-4 md:px-6 py-2.5 md:py-3 rounded-xl md:rounded-[16px] bg-zinc-100 hover:bg-zinc-200 font-semibold text-sm md:text-base text-zinc-700 transition-colors"
          >
            ← Back
          </button>
          
          <button
            onClick={onSubmit}
            className="flex-1 py-2.5 md:py-3 rounded-xl md:rounded-[16px] font-bold text-sm md:text-base text-white bg-gradient-to-r from-purple-600 to-purple-500 shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 hover:-translate-y-0.5 transition-all"
          >
            Submit Incident 🚀
          </button>
        </div>
      </motion.div>
    </div>
  );
}
