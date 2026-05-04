/**
 * Return Summary Card
 * Shows return duration and status
 */

'use client';

import { motion } from 'framer-motion';

export interface ReturnSummaryCardProps {
  destination: string;
  durationMinutes: number;
  releasedBy: string;
  isOverdue: boolean;
}

export function ReturnSummaryCard({
  destination,
  durationMinutes,
  releasedBy,
  isOverdue,
}: ReturnSummaryCardProps) {
  // Color code duration
  const getDurationColor = () => {
    if (durationMinutes < 5) return 'green';
    if (durationMinutes < 10) return 'orange';
    return 'red';
  };

  const durationColor = getDurationColor();

  const colorClasses = {
    green: 'bg-green-100 text-green-700 border-green-300',
    orange: 'bg-orange-100 text-orange-700 border-orange-300',
    red: 'bg-red-100 text-red-700 border-red-300',
  };

  const destinationIcons: Record<string, string> = {
    bathroom: '🚻',
    office: '🏫',
    health: '🏥',
    teacher: '👩‍🏫',
  };

  return (
    <div className="space-y-4">
      {/* Destination */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="text-4xl mb-2">
          {destinationIcons[destination] || '📍'}
        </div>
        <p className="text-sm text-zinc-600">كان في:</p>
        <p className="text-lg font-semibold text-zinc-900">
          {getDestinationLabel(destination)}
        </p>
      </motion.div>

      {/* Duration Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center"
      >
        <div
          className={`px-6 py-3 rounded-2xl border-2 ${colorClasses[durationColor]}`}
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">⏱</span>
            <div className="text-right">
              <p className="text-2xl font-bold">{durationMinutes}</p>
              <p className="text-xs">دقائق</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Overdue Warning */}
      {isOverdue && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-3 bg-red-50 border border-red-200 rounded-xl"
        >
          <p className="text-sm text-red-800 text-center font-medium">
            ⚠️ تجاوز الوقت المسموح
          </p>
        </motion.div>
      )}

      {/* Released By */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <p className="text-xs text-zinc-500">Released by:</p>
        <p className="text-sm font-medium text-zinc-700">{releasedBy}</p>
      </motion.div>
    </div>
  );
}

function getDestinationLabel(destination: string): string {
  const labels: Record<string, string> = {
    bathroom: 'الحمام',
    office: 'الإدارة',
    health: 'الصحة',
    teacher: 'المعلم',
  };
  return labels[destination] || destination;
}
