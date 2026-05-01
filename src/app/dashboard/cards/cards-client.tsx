'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Printer,
  QrCode,
  ArrowRight,
  ArrowLeft,
  ScanLine,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import type { CardsStats } from '@/lib/api/server/queries/student-affairs';

interface CardsClientProps {
  stats: CardsStats;
}

export function CardsClient({ stats }: CardsClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const actions = [
    {
      href: '/dashboard/print-all',
      titleAr: 'طباعة جميع البطاقات',
      titleEn: 'Print all cards',
      descAr: 'إنشاء وطباعة بطاقات QR لجميع الطلاب دفعة واحدة',
      descEn: 'Generate and print QR cards for the whole school in one batch',
      icon: Printer,
      gradient: 'from-purple-600 to-indigo-700',
    },
    {
      href: '/dashboard/print-student',
      titleAr: 'طباعة بطاقات محددة',
      titleEn: 'Print selected cards',
      descAr: 'ابحث، اختر، واطبع بطاقات لطلاب محددين',
      descEn: 'Search, select and print cards for individual students',
      icon: QrCode,
      gradient: 'from-blue-600 to-cyan-600',
    },
    {
      href: '/dashboard/students',
      titleAr: 'إدارة الطلاب',
      titleEn: 'Student directory',
      descAr: 'تصفّح جميع الطلاب وحالة بطاقاتهم',
      descEn: 'Browse the full student list and card status',
      icon: Users,
      gradient: 'from-emerald-600 to-teal-700',
    },
    {
      href: '/dashboard/scanner',
      titleAr: 'الماسح الضوئي',
      titleEn: 'QR Scanner',
      descAr: 'مسح بطاقات الطلاب للتحقق والإجراءات الفورية',
      descEn: 'Scan student cards for verification and quick actions',
      icon: ScanLine,
      gradient: 'from-amber-500 to-orange-600',
    },
  ];

  const metrics = [
    {
      label: isRTL ? 'إجمالي الطلاب' : 'Total students',
      value: stats.totalStudents,
      icon: Users,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: isRTL ? 'بطاقات جاهزة' : 'Cards issued',
      value: stats.cardsPrinted,
      icon: CheckCircle2,
      tone: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: isRTL ? 'بدون بطاقة' : 'Pending',
      value: stats.pending,
      icon: AlertCircle,
      tone: 'bg-amber-100 text-amber-700',
    },
    {
      label: isRTL ? 'نسبة الإنجاز' : 'Completion',
      value: `${stats.printRate}%`,
      icon: Clock,
      tone: 'bg-purple-100 text-purple-700',
    },
  ];

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <QrCode className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {isRTL ? 'بطاقات الطلاب' : 'Student cards'}
            </h1>
            <p className="text-slate-600 text-sm md:text-base">
              {isRTL
                ? 'أدوات إنشاء وطباعة بطاقات QR للطلاب'
                : 'Tools for generating and printing student QR cards'}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {metrics.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`w-9 h-9 rounded-xl ${m.tone} flex items-center justify-center`}
                >
                  <m.icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{m.value}</p>
              <p className="text-xs text-slate-500 mt-1 font-semibold">{m.label}</p>
            </motion.div>
          ))}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actions.map((a, i) => (
            <motion.div
              key={a.href}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
            >
              <Link
                href={a.href}
                className={`group block rounded-3xl p-6 bg-gradient-to-br ${a.gradient} text-white shadow-lg hover:shadow-2xl transition-all hover:-translate-y-0.5`}
              >
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/20">
                    <a.icon className="w-6 h-6" />
                  </div>
                  <Arrow className="w-5 h-5 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="mt-5 text-lg font-bold">
                  {isRTL ? a.titleAr : a.titleEn}
                </h3>
                <p className="mt-1 text-sm text-white/85">
                  {isRTL ? a.descAr : a.descEn}
                </p>
              </Link>
            </motion.div>
          ))}
        </section>
      </div>
    </div>
  );
}
