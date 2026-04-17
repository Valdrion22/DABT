/**
 * Activity Chart Component
 * Smooth SVG line chart with gradients for attendance visualization
 */

import { memo, useState } from 'react';
import { cn } from '@/lib/utils';

export interface ActivityDataPoint {
  month: string;
  present: number;
  absent: number;
}

export interface ActivityChartProps {
  data: ActivityDataPoint[];
  className?: string;
}

type Period = 'day' | 'week' | 'month';

// SVG Chart Constants
const CHART_HEIGHT = 200;
const CHART_WIDTH = 600;
const Y_SCALE = 2; // Scale factor for percentage to pixels
const X_SPACING = 100; // Horizontal spacing between data points
const X_OFFSET = 50; // Offset for first point

export const ActivityChart = memo(function ActivityChart({
  data,
  className,
}: ActivityChartProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('week');

  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className={cn('rounded-3xl bg-white border border-slate-200 p-6 shadow-lg', className)}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Attendance Trends</h3>
            <p className="text-sm text-slate-600">Last 6 months overview</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64 text-slate-500">
          No attendance data available
        </div>
      </div>
    );
  }

  return (
    <div className={cn('rounded-3xl bg-white border border-slate-200 p-6 shadow-lg', className)}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Attendance Trends</h3>
          <p className="text-sm text-slate-600">Last 6 months overview</p>
        </div>
        <div className="flex gap-2">
          {(['day', 'week', 'month'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                selectedPeriod === period
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="relative h-64">
        <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((y) => (
            <line
              key={y}
              x1="0"
              y1={CHART_HEIGHT - y * Y_SCALE}
              x2={CHART_WIDTH}
              y2={CHART_HEIGHT - y * Y_SCALE}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}

          {/* Present line (purple) */}
          <path
            d={`M 0,${CHART_HEIGHT - data[0].present * Y_SCALE} ${data
              .map((d, i) => `L ${i * X_SPACING + X_OFFSET},${CHART_HEIGHT - d.present * Y_SCALE}`)
              .join(' ')}`}
            fill="none"
            stroke="url(#gradient-purple)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Present area fill */}
          <path
            d={`M 0,${CHART_HEIGHT} L 0,${CHART_HEIGHT - data[0].present * Y_SCALE} ${data
              .map((d, i) => `L ${i * X_SPACING + X_OFFSET},${CHART_HEIGHT - d.present * Y_SCALE}`)
              .join(' ')} L ${(data.length - 1) * X_SPACING + X_OFFSET},${CHART_HEIGHT} Z`}
            fill="url(#gradient-purple-fill)"
            opacity="0.2"
          />

          {/* Absent line (red/orange) */}
          <path
            d={`M 0,${CHART_HEIGHT - data[0].absent * Y_SCALE} ${data
              .map((d, i) => `L ${i * X_SPACING + X_OFFSET},${CHART_HEIGHT - d.absent * Y_SCALE}`)
              .join(' ')}`}
            fill="none"
            stroke="url(#gradient-pink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Gradients */}
          <defs>
            <linearGradient id="gradient-purple" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
            <linearGradient id="gradient-purple-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="gradient-pink" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--danger)" />
              <stop offset="100%" stopColor="var(--warning)" />
            </linearGradient>
          </defs>
        </svg>

        {/* Legend */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ background: 'linear-gradient(to right, var(--primary), var(--accent))' }}
              aria-hidden="true"
            />
            <span className="text-sm text-slate-600">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ background: 'linear-gradient(to right, var(--danger), var(--warning))' }}
              aria-hidden="true"
            />
            <span className="text-sm text-slate-600">Absent</span>
          </div>
        </div>
      </div>
    </div>
  );
});
