'use client';

import { motion } from 'framer-motion';
import type { ScanMode } from '@/lib/scanner/types';

interface SessionHeaderChipProps {
  mode: ScanMode;
  className?: string;
  scheduleId?: string;
  classId?: string;
  current?: number;
  total?: number;
  exitCount?: number;
  routeName?: string;
}

/**
 * Session Header Chip
 * 
 * Shows mode-specific session info at top of screen
 * Updates dynamically as scans are recorded
 */
export function SessionHeaderChip({
  mode,
  className,
  scheduleId,
  classId,
  current = 0,
  total = 0,
  exitCount = 0,
  routeName,
}: SessionHeaderChipProps) {
  const content = getHeaderContent(mode, {
    scheduleId,
    classId,
    current,
    total,
    exitCount,
    routeName,
  });
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`
        pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center px-4
        ${className || ''}
      `}
    >
      <div className="rounded-full bg-white/90 px-6 py-2 shadow-lg backdrop-blur-md">
        <p className="text-sm font-medium text-zinc-900" dir="rtl">
          {content}
        </p>
      </div>
    </motion.div>
  );
}

function getHeaderContent(
  mode: ScanMode,
  data: {
    scheduleId?: string;
    classId?: string;
    current: number;
    total: number;
    exitCount: number;
    routeName?: string;
  }
): string {
  switch (mode) {
    case 'attendance':
      return `${data.classId || 'الصف'} · ${data.scheduleId || 'الحصة'} · ${data.current}/${data.total}`;
      
    case 'exit':
      return `${data.exitCount} خارجون الآن`;
      
    case 'return':
      return 'تسجيل العودة';
      
    case 'trust_verify':
      return 'التحقق بالشهود';
      
    case 'transfer':
      return 'نقل طالب';
      
    case 'bus_checkin':
      return `${data.routeName || 'الخط'} · ${data.current} طلاب صعدوا`;
      
    case 'emergency_locate':
      return 'تحديد الموقع الطارئ';
      
    case 'card_issue':
      return 'إصدار بطاقة';
      
    default:
      return 'مسح البطاقات';
  }
}
