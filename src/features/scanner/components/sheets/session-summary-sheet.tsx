/**
 * Session Summary Sheet
 * Displays session completion summary with statistics
 */

'use client';

import { motion } from 'framer-motion';
import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { CheckCircle2, XCircle, Clock, Smartphone, Save, RefreshCw } from 'lucide-react';

export interface SessionSummarySheetProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  sessionInfo: {
    className?: string;
    scheduleId?: string;
    mode: string;
  };
  onSendNotifications?: () => void;
  onSaveAndClose: () => void;
  onScanAgain?: () => void;
}

export function SessionSummarySheet({
  isOpen,
  onClose,
  students,
  sessionInfo,
  onSendNotifications,
  onSaveAndClose,
  onScanAgain,
}: SessionSummarySheetProps) {
  // Calculate statistics
  const presentCount = students.filter(s => s.status === 'present').length;
  const absentCount = students.filter(s => s.status === 'absent').length;
  const lateCount = students.filter(s => s.status === 'late').length;
  const absentStudents = students.filter(s => s.status === 'absent');

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="full">
      <div className="pb-6">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-100 to-green-50 rounded-[2rem] mb-4 shadow-lg shadow-green-500/20 border border-green-200/50"
          >
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </motion.div>
          <h2 className="text-2xl font-bold text-zinc-900 mb-1">
            Session Complete
          </h2>
          {sessionInfo.className && (
            <p className="text-sm text-zinc-500 font-medium">
              {sessionInfo.className}
            </p>
          )}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <StatCard
            icon={<CheckCircle2 className="w-5 h-5" />}
            label="Present"
            count={presentCount}
            color="green"
          />
          <StatCard
            icon={<XCircle className="w-5 h-5" />}
            label="Absent"
            count={absentCount}
            color="red"
          />
          <StatCard
            icon={<Clock className="w-5 h-5" />}
            label="Late"
            count={lateCount}
            color="orange"
          />
        </div>

        {/* Absent Students List */}
        {absentStudents.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-zinc-700 mb-3">
              Absent Students
            </h3>
            <div className="space-y-2">
              {absentStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-3.5 bg-gradient-to-br from-red-50 to-red-100/30 rounded-2xl border border-red-200/50 shadow-sm"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      {student.fullNameEn || student.fullNameAr}
                    </p>
                    {student.fullNameEn && student.fullNameAr && (
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {student.fullNameAr}
                      </p>
                    )}
                  </div>
                  <button className="text-xs text-red-600 hover:text-red-700 font-semibold px-3 py-1.5 bg-white/80 rounded-lg active:scale-95 transition-all">
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          {/* Send Notifications */}
          {absentCount > 0 && onSendNotifications && (
            <button
              onClick={onSendNotifications}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-2xl font-bold hover:from-purple-700 hover:to-purple-600 transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg shadow-purple-500/30 active:scale-[0.98]"
            >
              <Smartphone className="w-5 h-5" />
              <span>Send Absence Notifications ({absentCount})</span>
            </button>
          )}

          {/* Save and Close */}
          <button
            onClick={onSaveAndClose}
            className="w-full py-4 bg-gradient-to-r from-zinc-900 to-zinc-800 text-white rounded-2xl font-bold hover:from-zinc-800 hover:to-zinc-700 transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg shadow-zinc-900/30 active:scale-[0.98]"
          >
            <Save className="w-5 h-5" />
            <span>Save & Close</span>
          </button>

          {/* Scan Again */}
          {onScanAgain && (
            <button
              onClick={onScanAgain}
              className="w-full py-4 bg-white border-2 border-zinc-200 text-zinc-700 rounded-2xl font-bold hover:bg-zinc-50 hover:border-zinc-300 transition-all duration-200 flex items-center justify-center gap-2.5 active:scale-[0.98]"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Scan Again</span>
            </button>
          )}
        </div>
      </div>
    </SheetContainer>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  count: number;
  color: 'green' | 'red' | 'orange';
}

function StatCard({ icon, label, count, color }: StatCardProps) {
  const colorClasses = {
    green: 'bg-gradient-to-br from-green-50 to-green-100/50 text-green-600 border-green-200/50',
    red: 'bg-gradient-to-br from-red-50 to-red-100/50 text-red-600 border-red-200/50',
    orange: 'bg-gradient-to-br from-orange-50 to-orange-100/50 text-orange-600 border-orange-200/50',
  };

  return (
    <div className={`${colorClasses[color]} rounded-2xl p-4 text-center border shadow-sm`}>
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-2xl font-bold mb-1">{count}</p>
      <p className="text-xs font-semibold">{label}</p>
    </div>
  );
}
