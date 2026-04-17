'use client';

import { ShieldCheck } from 'lucide-react';
import type { CurrentClass } from './types';
import { useShell } from './context';

interface CurrentClassWidgetProps {
  classData: CurrentClass | null;
  onTakeAttendance?: () => void;
}

export function CurrentClassWidget({ classData, onTakeAttendance }: CurrentClassWidgetProps) {
  const { locale } = useShell();

  if (!classData) {
    return null;
  }

  const title = locale === 'ar' ? classData.titleAr : classData.title;
  const attendanceText = `${classData.attendanceCount}/${classData.totalStudents}`;
  const timeText = `${classData.startTime}–${classData.endTime}`;
  const labelText = locale === 'ar' ? 'الحصة الحالية' : 'Current Lesson';
  const buttonText = locale === 'ar' ? 'أخذ الحضور' : 'Take Attendance';

  return (
    <div className="mx-2 mb-2">
      <div className="relative p-3.5 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-600 to-purple-500 shadow-lg shadow-purple-500/25">
        <div 
          className="absolute inset-0 opacity-40 blur-2xl"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 20%, rgba(168, 85, 247, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 40% 80%, rgba(126, 34, 206, 0.2) 0%, transparent 50%)
            `
          }}
        />
        
        <div className="relative space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="relative flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-emerald-300 rounded-full shadow-sm shadow-emerald-400/50" />
                <div className="absolute w-1.5 h-1.5 bg-emerald-300 rounded-full animate-ping" />
              </div>
              <span className="text-[10px] font-bold text-white/95 uppercase tracking-wider">
                {labelText}
              </span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-white/25 backdrop-blur-xl border border-white/40 shadow-sm">
              <span className="text-xs font-bold text-white tabular-nums">
                {attendanceText}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-white leading-tight mb-1.5 drop-shadow-sm">
              {title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-white/95 font-medium">
              <span>{timeText}</span>
              <span className="w-1 h-1 rounded-full bg-white/70" />
              <span>{classData.room}</span>
            </div>
          </div>

          <button
            onClick={onTakeAttendance}
            className="w-full h-10 flex items-center justify-center gap-2 bg-white rounded-xl text-purple-600 text-sm font-bold shadow-md transition-all duration-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            <ShieldCheck className="w-4 h-4" />
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
