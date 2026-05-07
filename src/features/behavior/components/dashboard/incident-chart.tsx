'use client';

import { motion } from 'framer-motion';
import { BarChart3, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

interface IncidentChartProps {
  data: Array<{
    type: string;
    count: number;
    percentage: number;
    color: string;
    icon: string;
  }>;
  isLoading?: boolean;
}

export function IncidentChart({ data, isLoading = false }: IncidentChartProps) {
  const { t, language } = useTranslation();
  
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-center justify-between mb-2">
              <div className="h-4 bg-slate-200 rounded w-32" />
              <div className="h-4 bg-slate-200 rounded w-16" />
            </div>
            <div className="h-3 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div className="space-y-4">
      {data.map((item, index) => (
        <motion.div
          key={item.type}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="group"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{item.icon}</span>
              <span className="font-semibold text-slate-900">{item.type}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-600">{item.count} {t.dashboard.incidentsCount}</span>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                {item.percentage}%
              </span>
            </div>
          </div>

          {/* Bar */}
          <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.count / maxCount) * 100}%` }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: 'easeOut' }}
              className={cn(
                'h-full rounded-full transition-all duration-300',
                item.color,
                'group-hover:shadow-lg'
              )}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
