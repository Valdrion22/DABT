/**
 * Return Result Sheet
 * Shows return summary and confirmation
 */

'use client';

import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { ReturnSummaryCard } from '../cards/return-summary-card';
import { motion } from 'framer-motion';

export interface ReturnResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  exitInfo: {
    destination: string;
    durationMinutes: number;
    releasedBy: string;
  };
  onConfirmArrival: () => void;
  onRequestExplanation?: () => void;
}

export function ReturnResultSheet({
  isOpen,
  onClose,
  student,
  exitInfo,
  onConfirmArrival,
  onRequestExplanation,
}: ReturnResultSheetProps) {
  const isOverdue = exitInfo.durationMinutes > 10;

  const handleConfirm = () => {
    onConfirmArrival();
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

        {/* Return Summary */}
        <ReturnSummaryCard
          destination={exitInfo.destination}
          durationMinutes={exitInfo.durationMinutes}
          releasedBy={exitInfo.releasedBy}
          isOverdue={isOverdue}
        />

        {/* Action Buttons */}
        <div className="space-y-3 mt-6">
          {/* Confirm Arrival */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleConfirm}
            className="w-full py-3.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-xl font-semibold shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-2"
          >
            <span>✓</span>
            <span>وصل بسلام</span>
          </motion.button>

          {/* Request Explanation (if overdue) */}
          {isOverdue && onRequestExplanation && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onRequestExplanation();
                onClose();
              }}
              className="w-full py-3 bg-white border-2 border-zinc-200 text-zinc-700 rounded-xl font-medium hover:bg-zinc-50 transition-colors"
            >
              طلب توضيح من الطالب
            </motion.button>
          )}
        </div>
      </div>
    </SheetContainer>
  );
}
