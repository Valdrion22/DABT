/**
 * Attendance Rings Component
 * Three circular progress rings showing attendance metrics
 */

'use client';

import { motion } from 'framer-motion';

export interface AttendanceRingsProps {
  attendanceRate: number; // 0-1
  absenceCount: number;
  lateCount: number;
  last7Days?: boolean[]; // true = present, false = absent
}

export function AttendanceRings({
  attendanceRate,
  absenceCount,
  lateCount,
  last7Days = [],
}: AttendanceRingsProps) {
  return (
    <div className="py-6">
      {/* Three Rings */}
      <div className="flex justify-around items-center mb-6">
        <ProgressRing
          value={attendanceRate}
          label="Attendance"
          color="green"
          size={85}
        />
        <ProgressRing
          value={Math.min(absenceCount / 10, 1)} // Cap at 10 for visual
          label="Absences"
          color="red"
          size={85}
          displayValue={absenceCount.toString()}
        />
        <ProgressRing
          value={Math.min(lateCount / 5, 1)} // Cap at 5 for visual
          label="Late"
          color="blue"
          size={85}
          displayValue={lateCount.toString()}
        />
      </div>

      {/* Last 7 Days Strip */}
      {last7Days.length > 0 && (
        <div className="mt-6">
          <p className="text-xs text-zinc-500 mb-3 text-center font-semibold">Last 7 Days</p>
          <div className="flex justify-center gap-1.5">
            {last7Days.map((present, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.05, type: 'spring', damping: 15 }}
                className={`w-7 h-7 rounded-xl shadow-sm ${
                  present ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-zinc-200'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface ProgressRingProps {
  value: number; // 0-1
  label: string;
  color: 'green' | 'red' | 'blue' | 'orange';
  size?: number;
  displayValue?: string;
}

function ProgressRing({
  value,
  label,
  color,
  size = 80,
  displayValue,
}: ProgressRingProps) {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - value * circumference;

  const colorClasses = {
    green: 'stroke-green-500',
    red: 'stroke-red-500',
    blue: 'stroke-blue-500',
    orange: 'stroke-orange-500',
  };

  const textColorClasses = {
    green: 'text-green-600',
    red: 'text-red-600',
    blue: 'text-blue-600',
    orange: 'text-orange-600',
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background circle */}
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-zinc-100"
          />
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            className={colorClasses[color]}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
            style={{
              strokeDasharray: circumference,
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl font-bold ${textColorClasses[color]}`}>
            {displayValue || `${Math.round(value * 100)}%`}
          </span>
        </div>
      </div>

      {/* Label */}
      <p className="text-xs text-zinc-600 mt-2.5 font-bold">{label}</p>
    </div>
  );
}
