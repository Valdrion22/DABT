/**
 * Exit Result Sheet
 * Shows exit destination selection after scanning
 */

'use client';

import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { ExitDestinationGrid, ExitDestination } from '../cards/exit-destination-grid';
import { motion } from 'framer-motion';

export interface ExitResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  onRecordExit: (destination: ExitDestination, teacherName?: string) => void;
  currentExit?: {
    destination: ExitDestination;
    minutesAgo: number;
  };
}

export function ExitResultSheet({
  isOpen,
  onClose,
  student,
  onRecordExit,
  currentExit,
}: ExitResultSheetProps) {
  const handleRecordExit = (destination: ExitDestination, teacherName?: string) => {
    onRecordExit(destination, teacherName);
    onClose();
  };

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="half">
      <div className="pb-6">
        {/* Student Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4"
        >
          <h2 className="text-xl font-bold text-zinc-900 mb-1">
            {student.fullNameAr}
          </h2>
          {student.fullNameEn && (
            <p className="text-sm text-zinc-500">{student.fullNameEn}</p>
          )}
          <p className="text-xs text-zinc-400 mt-1">
            الصف {student.grade} {student.section}
          </p>
        </motion.div>

        {/* Exit Destination Grid */}
        <ExitDestinationGrid
          onSelect={handleRecordExit}
          currentDestination={currentExit?.destination}
        />
      </div>
    </SheetContainer>
  );
}
