/**
 * Student Card Component
 * Displays student info with status indicator and swipe actions
 * Optimized for instant rendering in large lists
 */

'use client';

import { motion } from 'framer-motion';
import { memo } from 'react';
import { Student } from '@/lib/scanner/types';

export interface StudentCardProps {
  student: Student;
  onStatusChange?: (status: 'present' | 'absent' | 'late') => void;
  onSwipe?: (direction: 'left' | 'right') => void;
  showActions?: boolean;
}

export const StudentCard = memo(function StudentCard({
  student,
  onStatusChange,
  showActions = false,
}: StudentCardProps) {
  const statusColors = {
    present: 'bg-green-500',
    absent: 'bg-red-500',
    late: 'bg-orange-500',
    no_card: 'bg-yellow-500',
    not_scanned: 'bg-zinc-300',
  };

  const statusColor = statusColors[student.status || 'not_scanned'];

  return (
    <div
      className="bg-white/80 backdrop-blur-xl border border-zinc-200/50 rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-lg hover:border-zinc-300/50 transition-all duration-200 active:scale-[0.98] cursor-pointer"
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        {/* Status Indicator */}
        <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${statusColor} mt-1.5 flex-shrink-0 shadow-sm`} />

        {/* Student Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
            {student.fullNameEn || student.fullNameAr}
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5 font-medium">
            Grade {student.grade} • Section {student.section}
          </p>
        </div>

        {/* Attendance Rate Badge */}
        {student.attendanceRate !== undefined && (
          <div className="flex-shrink-0">
            <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 bg-gradient-to-br from-zinc-100 to-zinc-50 rounded-xl shadow-sm border border-zinc-200/50">
              <p className="text-xs font-bold text-zinc-700">
                {Math.round(student.attendanceRate * 100)}%
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons (shown when tapped) */}
      {showActions && onStatusChange && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-3 pt-3 border-t border-zinc-200/50 flex flex-col sm:flex-row gap-2"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange('present');
            }}
            className="flex-1 px-3 py-2.5 bg-gradient-to-br from-green-50 to-green-100/50 text-green-700 rounded-xl text-sm font-semibold hover:from-green-100 hover:to-green-200/50 transition-all duration-200 active:scale-95 shadow-sm border border-green-200/50"
          >
            ✓ Present
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange('absent');
            }}
            className="flex-1 px-3 py-2.5 bg-gradient-to-br from-red-50 to-red-100/50 text-red-700 rounded-xl text-sm font-semibold hover:from-red-100 hover:to-red-200/50 transition-all duration-200 active:scale-95 shadow-sm border border-red-200/50"
          >
            ✗ Absent
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange('late');
            }}
            className="flex-1 px-3 py-2.5 bg-gradient-to-br from-orange-50 to-orange-100/50 text-orange-700 rounded-xl text-sm font-semibold hover:from-orange-100 hover:to-orange-200/50 transition-all duration-200 active:scale-95 shadow-sm border border-orange-200/50"
          >
            ⏰ Late
          </button>
        </motion.div>
      )}
    </div>
  );
});
