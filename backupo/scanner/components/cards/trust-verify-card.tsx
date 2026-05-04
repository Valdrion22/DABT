/**
 * Trust Verify Card
 * Two-witness verification UI
 */

'use client';

import { motion } from 'framer-motion';

export interface WitnessSlot {
  studentId?: string;
  studentName?: string;
  verified: boolean;
}

export interface TrustVerifyCardProps {
  targetStudentName: string;
  witnesses: [WitnessSlot, WitnessSlot];
  requireTwoWitnesses?: boolean;
}

export function TrustVerifyCard({
  targetStudentName,
  witnesses,
  requireTwoWitnesses = true,
}: TrustVerifyCardProps) {
  const [witness1, witness2] = witnesses;
  const isComplete = requireTwoWitnesses
    ? witness1.verified && witness2.verified
    : witness1.verified;

  return (
    <div className="space-y-4">
      {/* Target Student */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center p-4 bg-purple-50 border border-purple-200 rounded-xl"
      >
        <p className="text-sm text-purple-600 mb-1">الطالب المستهدف:</p>
        <p className="text-lg font-bold text-purple-900">{targetStudentName}</p>
        <p className="text-xs text-purple-600 mt-2">بدون بطاقة - يحتاج تأكيد</p>
      </motion.div>

      {/* Witness Slots */}
      <div className="space-y-3">
        <WitnessSlotComponent
          number={1}
          witness={witness1}
          delay={0.1}
        />
        {requireTwoWitnesses && (
          <WitnessSlotComponent
            number={2}
            witness={witness2}
            delay={0.2}
          />
        )}
      </div>

      {/* Instructions */}
      {!isComplete && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center p-3 bg-zinc-50 rounded-xl"
        >
          <p className="text-sm text-zinc-600">
            {witness1.verified
              ? 'مسح بطاقة الشاهد الثاني'
              : 'مسح بطاقة الشاهد الأول'}
          </p>
        </motion.div>
      )}

      {/* Success Message */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-4 bg-green-50 border border-green-200 rounded-xl"
        >
          <div className="text-3xl mb-2">✓</div>
          <p className="text-sm font-semibold text-green-800">
            تم التأكيد بنجاح
          </p>
          <p className="text-xs text-green-600 mt-1">
            سيتم تسجيل الحضور تلقائياً
          </p>
        </motion.div>
      )}
    </div>
  );
}

interface WitnessSlotComponentProps {
  number: 1 | 2;
  witness: WitnessSlot;
  delay?: number;
}

function WitnessSlotComponent({
  number,
  witness,
  delay = 0,
}: WitnessSlotComponentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`p-4 rounded-xl border-2 ${
        witness.verified
          ? 'bg-green-50 border-green-300'
          : 'bg-white border-zinc-200'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Circle Indicator */}
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
            witness.verified
              ? 'bg-green-500 text-white'
              : 'bg-zinc-200 text-zinc-400'
          }`}
        >
          {witness.verified ? '✓' : number}
        </div>

        {/* Witness Info */}
        <div className="flex-1 text-right">
          <p className="text-xs text-zinc-500 mb-1">الشاهد {number}:</p>
          {witness.verified && witness.studentName ? (
            <p className="text-sm font-semibold text-zinc-900">
              {witness.studentName}
            </p>
          ) : (
            <p className="text-sm text-zinc-400">مسح بطاقة الشاهد {number}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
