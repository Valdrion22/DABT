'use client';

import { Award, AlertTriangle, TrendingUp, Calendar, Clock } from 'lucide-react';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

interface StudentCardProps {
  student: Student;
  onClick: () => void;
}

export function StudentCard({ student, onClick }: StudentCardProps) {
  const riskLevel = student.risk_score < 0.3 ? 'low' : student.risk_score < 0.6 ? 'medium' : 'high';
  
  const riskConfig = {
    low: {
      bg: 'from-emerald-50 to-green-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      icon: Award,
      label: 'Low Risk',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-700',
    },
    medium: {
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: TrendingUp,
      label: 'Medium Risk',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-700',
    },
    high: {
      bg: 'from-rose-50 to-red-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      icon: AlertTriangle,
      label: 'High Risk',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-700',
    },
  };

  const config = riskConfig[riskLevel];
  const Icon = config.icon;

  // Calculate age
  const age = new Date().getFullYear() - new Date(student.date_of_birth).getFullYear();

  // Get initials
  const initials = student.full_name_en
    ?.split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase() || 'ST';

  return (
    <button
      onClick={onClick}
      className="group relative bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left w-full"
    >
      {/* Risk Badge */}
      <div className="absolute top-3 right-3">
        <div className={`${config.badgeBg} ${config.badgeText} px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1`}>
          <Icon className="w-3 h-3" />
          {config.label}
        </div>
      </div>

      {/* Avatar */}
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.bg} border-2 ${config.border} flex items-center justify-center mb-4`}>
        <span className={`text-xl font-bold ${config.text}`}>{initials}</span>
      </div>

      {/* Student Info */}
      <div className="space-y-2">
        <h3 className="font-bold text-slate-900 text-lg leading-tight pr-20" dir="rtl">
          {student.full_name_ar}
        </h3>
        <p className="text-sm text-slate-600 font-medium">{student.full_name_en}</p>

        {/* Quick Stats */}
        <div className="flex items-center gap-3 pt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <div className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center">
              <span className="text-violet-700 font-bold text-xs">{student.grade}</span>
            </div>
            <span className="font-semibold">Grade {student.grade}-{student.section}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="w-3.5 h-3.5" />
            {age} years
          </div>
        </div>

        {/* Risk Score Bar */}
        <div className="pt-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-600">Risk Score</span>
            <span className={`text-xs font-bold ${config.text}`}>
              {Math.round(student.risk_score * 100)}%
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${config.bg} transition-all duration-500`}
              style={{ width: `${student.risk_score * 100}%` }}
            />
          </div>
        </div>

        {/* Last Scan */}
        {student.last_scan_at && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-2">
            <Clock className="w-3.5 h-3.5" />
            Last seen: {new Date(student.last_scan_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        )}
      </div>

      {/* Hover Effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/0 to-purple-500/0 group-hover:from-violet-500/5 group-hover:to-purple-500/5 transition-all duration-300 pointer-events-none" />
    </button>
  );
}
