'use client';

import { Award, AlertTriangle, TrendingUp, History } from 'lucide-react';
import type { Database } from '@/types/database.types';

type Student = Database['public']['Tables']['students']['Row'];

interface StudentCardProps {
  student: Student;
  onClick: () => void;
}

export function StudentCard({ student, onClick }: StudentCardProps) {
  const riskLevel = Number(student.risk_score ?? 0) < 0.3 ? 'low' : Number(student.risk_score ?? 0) < 0.6 ? 'medium' : 'high';
  
  const riskConfig = {
    low: {
      bg: 'from-emerald-50 to-green-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      icon: Award,
      label: 'Low Risk',
      labelAr: 'منخفض المخاطر',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-700',
    },
    medium: {
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: TrendingUp,
      label: 'Medium Risk',
      labelAr: 'متوسط المخاطر',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-700',
    },
    high: {
      bg: 'from-rose-50 to-red-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      icon: AlertTriangle,
      label: 'High Risk',
      labelAr: 'عالي المخاطر',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-700',
    },
  };

  const config = riskConfig[riskLevel];
  const Icon = config.icon;

  // Get initials
  const initials = student.full_name_en
    ?.split(' ')
    .slice(0, 2)
    .map((n: string) => n[0])
    .join('') || 'ST';

  // Gender display
  const genderDisplay: Record<string, { en: string; ar: string }> = {
    male: { en: 'Male', ar: 'ذكر' },
    female: { en: 'Female', ar: 'أنثى' },
  };
  
  const displayGender = genderDisplay[student.gender] || { en: 'N/A', ar: 'غير محدد' };

  return (
    <button
      onClick={onClick}
      className="group relative bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left w-full"
    >
      {/* Risk Badge */}
      <div className="absolute top-3 right-3">
        <div className={`${config.badgeBg} ${config.badgeText} px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1`}>
          <Icon className="w-3 h-3" />
          <span className="hidden sm:inline">{config.label}</span>
        </div>
      </div>

      {/* Avatar */}
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.bg} border-2 ${config.border} flex items-center justify-center mb-4`}>
        <span className={`text-xl font-bold ${config.text}`}>{initials}</span>
      </div>

      {/* Student Info */}
      <div className="space-y-2">
        {/* Names */}
        <h3 className="font-bold text-slate-900 text-lg leading-tight pr-20" dir="rtl">
          {student?.full_name_ar}
        </h3>
        <p className="text-sm text-slate-600 font-medium">{student.full_name_en}</p>

        {/* Grade, Section, Gender */}
        <div className="flex items-center gap-2 pt-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-100">
            <span className="text-violet-700 font-bold text-xs">Grade {student.grade}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-100">
            <span className="text-blue-700 font-bold text-xs">Section {student.section}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100">
            <span className="text-slate-700 font-bold text-xs">{displayGender.en}</span>
          </div>
        </div>

        {/* Risk Score Bar */}
        <div className="pt-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-600">Risk Level</span>
            <span className={`text-xs font-bold ${config.text}`}>
              {Math.round(Number(student.risk_score ?? 0) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${config.bg} transition-all duration-500`}
              style={{ width: `${Number(student.risk_score ?? 0) * 100}%` }}
            />
          </div>
        </div>

        {/* History Link */}
        <div className="flex items-center gap-1.5 text-xs text-violet-600 pt-2 font-semibold">
          <History className="w-3.5 h-3.5" />
          View History
        </div>
      </div>

      {/* Hover Effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/0 to-purple-500/0 group-hover:from-violet-500/5 group-hover:to-purple-500/5 transition-all duration-300 pointer-events-none" />
    </button>
  );
}
