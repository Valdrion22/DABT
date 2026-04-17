/**
 * Bus Checkin Result Sheet
 * Shows bus boarding confirmation
 */

'use client';

import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { motion } from 'framer-motion';
import { Bus, MapPin, Smartphone, Check } from 'lucide-react';

export interface BusCheckinResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  busInfo: {
    routeName: string;
    routeNumber: string;
    stopName: string;
    boardedCount: number;
    totalExpected: number;
  };
  onConfirmBoarding: () => void;
}

export function BusCheckinResultSheet({
  isOpen,
  onClose,
  student,
  busInfo,
  onConfirmBoarding,
}: BusCheckinResultSheetProps) {
  const handleConfirm = () => {
    onConfirmBoarding();
    onClose();
  };

  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="half">
      <div className="pb-6">
        {/* Bus Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="text-center mb-4"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-100 to-orange-50 rounded-3xl mb-2 shadow-lg">
            <Bus className="w-10 h-10 text-orange-600" />
          </div>
          <p className="text-sm text-zinc-500">{busInfo.routeName}</p>
          <p className="text-xs text-zinc-400">الخط {busInfo.routeNumber}</p>
        </motion.div>

        {/* Student Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl"
        >
          <h2 className="text-lg font-bold text-purple-900 mb-1">
            {student.fullNameAr}
          </h2>
          {student.fullNameEn && (
            <p className="text-sm text-purple-600">{student.fullNameEn}</p>
          )}
          <div className="flex items-center justify-center gap-1.5 text-xs text-purple-500 mt-2">
            <MapPin className="w-3.5 h-3.5" />
            <span>{busInfo.stopName}</span>
          </div>
        </motion.div>

        {/* Boarding Count */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-6 p-4 bg-zinc-50 rounded-xl"
        >
          <p className="text-xs text-zinc-500 mb-1">عدد الطلاب على متن الحافلة:</p>
          <p className="text-3xl font-bold text-zinc-900">
            {busInfo.boardedCount + 1} / {busInfo.totalExpected}
          </p>
          <div className="mt-2 w-full bg-zinc-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${((busInfo.boardedCount + 1) / busInfo.totalExpected) * 100}%`,
              }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-gradient-to-r from-purple-600 to-purple-500 h-2 rounded-full"
            />
          </div>
        </motion.div>

        {/* Confirm Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleConfirm}
          className="w-full py-3.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-xl font-semibold shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          <span>تأكيد الصعود</span>
        </motion.button>

        {/* Guardian Notification */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl"
        >
          <div className="flex items-center justify-center gap-2 text-xs text-blue-800">
            <Smartphone className="w-4 h-4" />
            <span>سيتم إرسال إشعار لولي الأمر</span>
          </div>
        </motion.div>
      </div>
    </SheetContainer>
  );
}
