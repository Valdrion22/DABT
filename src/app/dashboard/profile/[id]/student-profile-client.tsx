'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  QrCode,
  CalendarDays,
  TrendingUp,
  AlertTriangle,
  Phone,
  IdCard,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { HealthCardDisplay } from '@/features/students/components/health-card-display';
import type { HealthCardRow } from '@/lib/api/server/queries/student-affairs';

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
  student_id_number: string | null;
  parent_phone: string | null;
  card_token: string | null;
  card_issued_at: string | null;
  risk_score: number | null;
}

interface StudentProfileClientProps {
  student: Student;
  healthCards: HealthCardRow[];
  role: string;
}

export function StudentProfileClient({
  student,
  healthCards,
  role,
}: StudentProfileClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const Back = isRTL ? ArrowRight : ArrowLeft;
  const canEditCards = ['student_affairs', 'principal', 'admin'].includes(role);

  const activeCards = healthCards.filter((c) => c.is_active);

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <Back className="w-4 h-4" />
            {isRTL ? 'العودة' : 'Back'}
          </Link>
          {canEditCards && (
            <Link
              href="/dashboard/health-cards"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              {isRTL ? 'إدارة البطاقات الصحية' : 'Manage health cards'}
            </Link>
          )}
        </div>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white text-4xl font-bold shrink-0">
              {(isRTL ? student.full_name_ar : student.full_name_en || student.full_name_ar).charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {isRTL ? student.full_name_ar : student.full_name_en || student.full_name_ar}
              </h1>
              <p className="text-slate-600 text-sm mt-1">
                {isRTL ? `الصف ${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
                {student.student_id_number ? ` · ${student.student_id_number}` : ''}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {activeCards.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-rose-100 text-rose-700">
                    <Heart className="w-3.5 h-3.5" />
                    {isRTL ? `${activeCards.length} بطاقة صحية` : `${activeCards.length} health card${activeCards.length > 1 ? 's' : ''}`}
                  </span>
                )}
                {student.card_token ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700">
                    <QrCode className="w-3.5 h-3.5" />
                    {isRTL ? 'بطاقة QR صادرة' : 'QR card issued'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-amber-100 text-amber-700">
                    <QrCode className="w-3.5 h-3.5" />
                    {isRTL ? 'بدون بطاقة QR' : 'No QR card yet'}
                  </span>
                )}
                {student.risk_score != null && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full ${
                      student.risk_score >= 0.6
                        ? 'bg-rose-100 text-rose-700'
                        : student.risk_score >= 0.3
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    {isRTL ? 'مؤشر الخطورة' : 'Risk'}:{' '}
                    {Math.round(Number(student.risk_score) * 100)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <DataItem
              icon={<IdCard className="w-4 h-4" />}
              label={isRTL ? 'رقم الطالب' : 'Student ID'}
              value={student.student_id_number || '—'}
            />
            <DataItem
              icon={<Phone className="w-4 h-4" />}
              label={isRTL ? 'هاتف ولي الأمر' : 'Parent phone'}
              value={student.parent_phone || '—'}
            />
            <DataItem
              icon={<CalendarDays className="w-4 h-4" />}
              label={isRTL ? 'تاريخ إصدار QR' : 'QR issued at'}
              value={
                student.card_issued_at
                  ? new Date(student.card_issued_at).toLocaleDateString(
                      isRTL ? 'ar-SA' : 'en-US'
                    )
                  : '—'
              }
            />
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6"
        >
          {healthCards.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 flex items-center justify-center mb-3">
                <Heart className="w-6 h-6 text-rose-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">
                {isRTL ? 'لا توجد بطاقات صحية' : 'No health cards'}
              </h3>
              <p className="text-sm text-slate-600">
                {isRTL
                  ? 'لم يتم إصدار أي بطاقة صحية لهذا الطالب بعد.'
                  : 'No health cards have been issued for this student yet.'}
              </p>
            </div>
          ) : (
            <HealthCardDisplay healthCards={healthCards as any} isRTL={isRTL} />
          )}
        </motion.section>

        {canEditCards && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            <p className="text-sm text-amber-800">
              {isRTL
                ? 'تنبيه: أي تغيير على البطاقات الصحية يطبَّق فوراً على نظام الخروج والمعلمين.'
                : 'Heads up: any health card change immediately affects the exit system and teacher views.'}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function DataItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
      <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">
        {icon}
        {label}
      </div>
      <p className="text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}
