/**
 * Attendance Result Sheet
 * Shows student attendance metrics after scanning
 */

'use client';

import { useState, useEffect } from 'react';
import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { AttendanceRings } from '../cards/attendance-rings';
import { motion } from 'framer-motion';
import { apiService } from '@/lib/services/api.service';

export interface AttendanceResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  onAction: (action: 'present' | 'absent' | 'late' | 'no_card') => void;
}

export function AttendanceResultSheet({
  isOpen,
  onClose,
  student,
  onAction,
}: AttendanceResultSheetProps) {
  const [metrics, setMetrics] = useState<{
    last7Days: boolean[];
    absenceCount: number;
    lateCount: number;
    attendanceRate: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch attendance metrics when sheet opens
  useEffect(() => {
    if (isOpen && student.id) {
      setIsLoading(true);
      apiService
        .getStudentAttendanceMetrics(Number(student.id), 7)
        .then((data) => {
          setMetrics({
            last7Days: data.last_7_days,
            absenceCount: data.absence_count,
            lateCount: data.late_count,
            attendanceRate: data.attendance_rate,
          });
        })
        .catch((error) => {
          console.error('Failed to fetch attendance metrics:', error);
          // Fallback to default values
          setMetrics({
            last7Days: [true, true, true, true, true, false, false],
            absenceCount: 0,
            lateCount: 0,
            attendanceRate: student.attendanceRate || 0,
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen, student.id, student.attendanceRate]);

  const last7Days = metrics?.last7Days || [];
  const absenceCount = metrics?.absenceCount || 0;
  const lateCount = metrics?.lateCount || 0;

  const handleAction = (action: 'present' | 'absent' | 'late' | 'no_card') => {
    onAction(action);
    onClose();
  };

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="half">
      <div className="pb-6">
        {/* Student Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h2 className="text-2xl font-bold text-zinc-900 mb-1">
            {student.fullNameEn || student.fullNameAr}
          </h2>
          {student.fullNameEn && student.fullNameAr && (
            <p className="text-sm text-zinc-500 font-medium">{student.fullNameAr}</p>
          )}
          <p className="text-xs text-zinc-400 mt-2 font-semibold">
            Grade {student.grade} • Section {student.section}
          </p>
        </motion.div>

        {/* Attendance Rings */}
        <AttendanceRings
          attendanceRate={student.attendanceRate || 0.92}
          absenceCount={absenceCount}
          lateCount={lateCount}
          last7Days={last7Days}
        />

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <ActionButton
            icon="✓"
            label="Present"
            color="green"
            onClick={() => handleAction('present')}
          />
          <ActionButton
            icon="✗"
            label="Absent"
            color="red"
            onClick={() => handleAction('absent')}
          />
          <ActionButton
            icon="⏰"
            label="Late"
            color="orange"
            onClick={() => handleAction('late')}
          />
          <ActionButton
            icon="🚫"
            label="No Card"
            color="gray"
            onClick={() => handleAction('no_card')}
          />
        </div>
      </div>
    </SheetContainer>
  );
}

interface ActionButtonProps {
  icon: string;
  label: string;
  color: 'green' | 'red' | 'orange' | 'gray';
  onClick: () => void;
}

function ActionButton({ icon, label, color, onClick }: ActionButtonProps) {
  const colorClasses = {
    green: 'bg-gradient-to-br from-green-50 to-green-100/50 text-green-700 hover:from-green-100 hover:to-green-200/50 border-green-200/50 shadow-green-500/10',
    red: 'bg-gradient-to-br from-red-50 to-red-100/50 text-red-700 hover:from-red-100 hover:to-red-200/50 border-red-200/50 shadow-red-500/10',
    orange: 'bg-gradient-to-br from-orange-50 to-orange-100/50 text-orange-700 hover:from-orange-100 hover:to-orange-200/50 border-orange-200/50 shadow-orange-500/10',
    gray: 'bg-gradient-to-br from-zinc-50 to-zinc-100/50 text-zinc-700 hover:from-zinc-100 hover:to-zinc-200/50 border-zinc-200/50 shadow-zinc-500/10',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`py-3.5 px-4 rounded-2xl font-bold text-sm border-2 transition-all duration-200 ${colorClasses[color]} flex items-center justify-center gap-2 shadow-lg active:scale-95`}
    >
      <span className="text-lg">{icon}</span>
      <span>{label}</span>
    </motion.button>
  );
}
