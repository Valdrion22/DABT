'use client';

import { Award, AlertTriangle, TrendingUp, ChevronRight } from 'lucide-react';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

interface StudentListItemProps {
  student: Student;
  onClick: () => void;
}

export function StudentListItem({ student, onClick }: StudentListItemProps) {
  const riskLevel = Number(student.risk_score ?? 0) < 0.3 ? 'low' : Number(student.risk_score ?? 0) < 0.6 ? 'medium' : 'high';
  
  const riskConfig = {
    low: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      icon: Award,
      label: 'Low Risk',
      dotBg: 'bg-emerald-500',
    },
    medium: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      icon: TrendingUp,
      label: 'Medium Risk',
      dotBg: 'bg-amber-500',
    },
    high: {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      icon: AlertTriangle,
      label: 'High Risk',
      dotBg: 'bg-rose-500',
    },
  };

  const config = riskConfig[riskLevel];
  const _Icon = config.icon;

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
      className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 transition-all duration-200 group"
    >
      {/* Avatar */}
      <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
        <span className={`text-sm font-bold ${config.text}`}>{initials}</span>
      </div>

      {/* Student Info */}
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 truncate" dir="rtl">
            {student?.full_name_ar}
          </h3>
          <span className="text-xs text-slate-500 flex-shrink-0">
            Grade {student.grade}-{student.section}
          </span>
        </div>
        <p className="text-sm text-slate-600 truncate">{student.full_name_en}</p>
      </div>

      {/* Risk Indicator */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${config.dotBg}`} />
          <span className={`text-sm font-semibold ${config.text}`}>
            {Math.round(Number(student.risk_score ?? 0) * 100)}%
          </span>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-violet-600 transition-colors" />
      </div>
    </button>
  );
}
