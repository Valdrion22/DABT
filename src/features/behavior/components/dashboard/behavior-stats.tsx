'use client';

import { motion } from 'framer-motion';
import { Activity, CheckCircle2, TrendingUp, Clock, AlertTriangle, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BehaviorStatsProps {
  activeIncidents: number;
  resolvedIncidents: number;
  positiveIncidents: number;
  negativeIncidents: number;
  resolutionRate: number;
  avgResponseTime: string;
  isLoading?: boolean;
}

export function BehaviorStats({
  activeIncidents,
  resolvedIncidents,
  positiveIncidents,
  negativeIncidents,
  resolutionRate,
  avgResponseTime,
  isLoading = false,
}: BehaviorStatsProps) {
  const stats = [
    {
      label: 'Active Cases',
      value: activeIncidents,
      icon: Activity,
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      change: '+12%',
      trend: 'up' as const,
    },
    {
      label: 'Resolution Rate',
      value: `${resolutionRate}%`,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      change: '+8%',
      trend: 'up' as const,
    },
    {
      label: 'Positive Reports',
      value: positiveIncidents,
      icon: Award,
      color: 'from-amber-500 to-yellow-600',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      change: '+24%',
      trend: 'up' as const,
    },
    {
      label: 'Avg Response',
      value: avgResponseTime,
      icon: Clock,
      color: 'from-purple-500 to-indigo-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      change: '-15%',
      trend: 'down' as const,
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-24 mb-4" />
            <div className="h-8 bg-slate-200 rounded w-16 mb-2" />
            <div className="h-3 bg-slate-200 rounded w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-lg hover:border-slate-300 transition-all duration-300"
        >
          {/* Background Gradient */}
          <div className={cn(
            'absolute top-0 right-0 w-32 h-32 opacity-5 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-10',
            `bg-gradient-to-br ${stat.color}`
          )} />

          {/* Icon */}
          <div className={cn(
            'inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4',
            `bg-gradient-to-br ${stat.color}`,
            'shadow-lg'
          )}>
            <stat.icon className="w-6 h-6 text-white" />
          </div>

          {/* Label */}
          <div className="text-sm font-semibold text-slate-600 mb-1">
            {stat.label}
          </div>

          {/* Value */}
          <div className="text-3xl font-bold text-slate-900 mb-2">
            {stat.value}
          </div>

          {/* Trend */}
          <div className="flex items-center gap-1">
            <TrendingUp className={cn(
              'w-4 h-4',
              stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600',
              stat.trend === 'down' && 'rotate-180'
            )} />
            <span className={cn(
              'text-xs font-semibold',
              stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'
            )}>
              {stat.change}
            </span>
            <span className="text-xs text-slate-500 ml-1">vs last week</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
