/**
 * Trust Verify Result Sheet
 * Shows witness verification progress
 */

'use client';

import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { TrustVerifyCard, WitnessSlot } from '../cards/trust-verify-card';
import { motion } from 'framer-motion';

export interface TrustVerifyResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  targetStudent: Student;
  witnesses: [WitnessSlot, WitnessSlot];
  requireTwoWitnesses?: boolean;
}

export function TrustVerifyResultSheet({
  isOpen,
  onClose,
  targetStudent,
  witnesses,
  requireTwoWitnesses = true,
}: TrustVerifyResultSheetProps) {
  const [witness1, witness2] = witnesses;
  const isComplete = requireTwoWitnesses
    ? witness1.verified && witness2.verified
    : witness1.verified;

  // Auto-close after completion
  if (isComplete) {
    setTimeout(() => {
      onClose();
    }, 2000);
  }

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="half">
      <div className="pb-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h2 className="text-xl font-bold text-zinc-900 mb-2">
            تأكيد الحضور
          </h2>
          <p className="text-sm text-zinc-500">
            Cardless Attendance Verification
          </p>
        </motion.div>

        {/* Trust Verify Card */}
        <TrustVerifyCard
          targetStudentName={targetStudent.fullNameAr}
          witnesses={witnesses}
          requireTwoWitnesses={requireTwoWitnesses}
        />
      </div>
    </SheetContainer>
  );
}
