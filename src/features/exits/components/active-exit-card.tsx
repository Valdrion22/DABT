/**
 * Active Exit Card Component
 * Shows live countdown and overdue status
 */

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, AlertTriangle, MapPin, User } from 'lucide-react';
import { ReturnButton } from './return-button';
import { calculateOverdueLevel } from '@/lib/exits/warning-levels';

interface ActiveExitCardProps {
  exit: {
    id: string;
    student_id: number;
    destination_id: string;
    requested_at: string;
    expected_return_at: string;
    requires_scan_return?: boolean;
    status: string;
  };
  student: {
    id: number;
    full_name_ar: string;
    full_name_en?: string;
    grade: number;
    section: string;
  };
  onReturn?: (exitId: string) => void;
  onScanClick?: () => void;
  isRTL?: boolean;
}

export function ActiveExitCard({ exit, student, onReturn, onScanClick, isRTL = true }: ActiveExitCardProps) {
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [overdueMinutes, setOverdueMinutes] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update countdown every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      const expectedReturn = new Date(exit.expected_return_at);
      const diff = expectedReturn.getTime() - now.getTime();

      if (diff > 0) {
        setTimeRemaining(Math.floor(diff / 60000)); // minutes
        setOverdueMinutes(0);
      } else {
        setTimeRemaining(0);
        setOverdueMinutes(Math.floor(Math.abs(diff) / 60000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [exit.expected_return_at]);

  const overdueLevel = calculateOverdueLevel(overdueMinutes);

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return name.substring(0, 2);
  };

  const getDestinationName = (destId: string) => {
    // Map destination IDs to display names
    const destMap: Record<string, { ar: string; en: string }> = {
      restroom: { ar: 'دورة المياه', en: 'Restroom' },
      bathroom: { ar: 'دورة المياه', en: 'Bathroom' },
      clinic: { ar: 'العيادة', en: 'Clinic' },
      office: { ar: 'المكتب', en: 'Office' },
      library: { ar: 'المكتبة', en: 'Library' },
      cafeteria: { ar: 'الكافتيريا', en: 'Cafeteria' },
    };

    const dest = destMap[destId] || { ar: destId, en: destId };
    return isRTL ? dest.ar : dest.en;
  };

  const getCardStyle = () => {
    switch (overdueLevel) {
      case 'red':
        return 'bg-red-50 border-red-300 shadow-red-200';
      case 'orange':
        return 'bg-orange-50 border-orange-300 shadow-orange-200';
      case 'yellow':
        return 'bg-yellow-50 border-yellow-300 shadow-yellow-200';
      default:
        return 'bg-white border-slate-200 shadow-slate-100';
    }
  };

  const getTimeStyle = () => {
    switch (overdueLevel) {
      case 'red':
        return 'text-red-600';
      case 'orange':
        return 'text-orange-600';
      case 'yellow':
        return 'text-yellow-600';
      default:
        return 'text-slate-900';
    }
  };

  const exitTime = new Date(exit.requested_at);
  const exitTimeStr = exitTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={`rounded-2xl p-5 border-2 transition-all ${getCardStyle()} ${
        overdueLevel === 'red' ? 'animate-pulse' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 flex-1">
          {/* Student Avatar */}
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center flex-shrink-0">
            <span className="font-bold text-lg text-purple-700">
              {getInitials(student.full_name_ar)}
            </span>
          </div>

          {/* Student Info */}
          <div className="flex-1 min-w-0">
            <p className="font-bold text-slate-900 truncate" dir={isRTL ? 'rtl' : 'ltr'}>
              {student.full_name_ar}
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <User className="w-3.5 h-3.5" />
              <span>
                {isRTL ? 'الصف' : 'Grade'} {student.grade} • {student.section}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 mt-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{getDestinationName(exit.destination_id)}</span>
            </div>
          </div>
        </div>

        {/* Time Display */}
        <div className="text-right flex-shrink-0 ml-3">
          {timeRemaining > 0 ? (
            <>
              <div className={`text-3xl font-bold tabular-nums ${getTimeStyle()}`}>
                {timeRemaining}
                <span className="text-lg">{isRTL ? 'د' : 'm'}</span>
              </div>
              <div className="text-xs text-slate-600 font-semibold mt-1">
                {isRTL ? 'متبقي' : 'remaining'}
              </div>
            </>
          ) : (
            <>
              <div className={`text-3xl font-bold tabular-nums ${getTimeStyle()}`}>
                +{overdueMinutes}
                <span className="text-lg">{isRTL ? 'د' : 'm'}</span>
              </div>
              <div className={`text-xs font-bold mt-1 flex items-center gap-1 ${getTimeStyle()}`}>
                <AlertTriangle className="w-3.5 h-3.5" />
                {isRTL ? 'متأخر' : 'OVERDUE'}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Exit Time */}
      <div className="flex items-center gap-2 text-xs text-slate-600 mb-3 px-1">
        <Clock className="w-3.5 h-3.5" />
        <span>
          {isRTL ? 'خرج الساعة' : 'Exited at'} {exitTimeStr}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: '100%' }}
            animate={{
              width: timeRemaining > 0 
                ? `${(timeRemaining / (timeRemaining + overdueMinutes)) * 100}%`
                : '0%'
            }}
            transition={{ duration: 0.5 }}
            className={`h-full ${
              overdueLevel === 'red' ? 'bg-red-500' :
              overdueLevel === 'orange' ? 'bg-orange-500' :
              overdueLevel === 'yellow' ? 'bg-yellow-500' :
              'bg-green-500'
            }`}
          />
        </div>
      </div>

      {/* Return Button */}
      <div className="flex items-center gap-2">
        <ReturnButton
          exitId={exit.id}
          studentName={student.full_name_ar}
          requiresScan={exit.requires_scan_return ?? true}
          overdueLevel={overdueLevel}
          onScanClick={onScanClick}
        />
      </div>
    </motion.div>
  );
}
