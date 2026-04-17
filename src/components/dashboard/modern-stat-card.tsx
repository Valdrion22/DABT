/**
 * Modern Statistical Card Component
 * Features glassmorphism, gradients, and smooth animations
 */

import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ModernStatCardProps {
  label: string;
  value: string;
  total?: string;
  percentage?: number;
  trend?: string;
  color: string;
  icon: LucideIcon;
  bgColor: string;
  className?: string;
}

export const ModernStatCard = memo(function ModernStatCard({
  label,
  value,
  total,
  percentage,
  trend,
  color,
  icon: Icon,
  bgColor,
  className,
}: ModernStatCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-5',
        'hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group',
        className
      )}
    >
      {/* Background gradient */}
      <div 
        className={cn(
          'absolute top-0 right-0 w-20 h-20 rounded-full blur-2xl',
          'opacity-10 group-hover:opacity-20 transition-opacity',
          `bg-gradient-to-br ${color}`
        )}
      />
      
      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className={cn('p-2.5 rounded-xl', bgColor)}>
            <Icon className={cn('w-5 h-5', `bg-gradient-to-br ${color} bg-clip-text text-transparent`)} />
          </div>
          {percentage !== undefined && percentage > 0 && (
            <div className="text-right">
              <div className="text-2xl font-bold text-slate-900">{percentage}%</div>
            </div>
          )}
        </div>
        
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{value}</span>
            {total && <span className="text-sm text-slate-500">/ {total}</span>}
          </div>
          {trend && (
            <p
              className={cn(
                'text-xs font-medium',
                trend.includes('+') && 'text-green-600',
                trend.includes('attention') && 'text-orange-600',
                !trend.includes('+') && !trend.includes('attention') && 'text-slate-600'
              )}
            >
              {trend}
            </p>
          )}
        </div>
      </div>
    </div>
  );
});
