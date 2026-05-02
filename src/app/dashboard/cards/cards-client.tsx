'use client';

import Link from 'next/link';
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
      gradient: 'from-purple-600 to-purple-700',
      iconBg: 'bg-purple-500/20',
    },
    {
      href: '/dashboard/print-student',
      titleAr: 'طباعة بطاقات محددة',
      titleEn: 'Print selected cards',
      descAr: 'ابحث، اختر، واطبع بطاقات لطلاب محددين',
      descEn: 'Search, select and print cards for individual students',
      icon: QrCode,
      gradient: 'from-primary-600 to-primary-700',
      iconBg: 'bg-primary-500/20',
    },
    {
      href: '/dashboard/students',
      titleAr: 'إدارة الطلاب',
      titleEn: 'Student directory',
      descAr: 'تصفّح جميع الطلاب وحالة بطاقاتهم',
      descEn: 'Browse the full student list and card status',
      icon: Users,
      gradient: 'from-success-600 to-success-700',
      iconBg: 'bg-success-500/20',
    },
    {
      href: '/dashboard/scanner',
      titleAr: 'الماسح الضوئي',
      titleEn: 'QR Scanner',
      descAr: 'مسح بطاقات الطلاب للتحقق والإجراءات الفورية',
      descEn: 'Scan student cards for verification and quick actions',
      icon: ScanLine,
      gradient: 'from-warning-500 to-warning-600',
      iconBg: 'bg-warning-400/20',
    },
  ];

  const metrics = [
    {
      label: isRTL ? 'إجمالي الطلاب' : 'Total students',
      value: stats.totalStudents,
      icon: Users,
      tone: 'bg-slate-50 text-slate-700 border-slate-200',
    },
    {
      label: isRTL ? 'بطاقات جاهزة' : 'Cards issued',
      value: stats.cardsPrinted,
      icon: CheckCircle2,
      tone: 'bg-success-50 text-success-700 border-success-200',
    },
    {
      label: isRTL ? 'بدون بطاقة' : 'Pending',
      value: stats.pending,
      icon: AlertCircle,
      tone: 'bg-warning-50 text-warning-700 border-warning-200',
    },
    {
      label: isRTL ? 'نسبة الإنجاز' : 'Completion',
      value: `${stats.printRate}%`,
      icon: Clock,
      tone: 'bg-purple-50 text-purple-700 border-purple-200',
    },
  ];

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-purple flex items-center justify-center shadow-lg shadow-purple-500/30">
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
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`rounded-2xl bg-white border-2 p-4 shadow-sm ${m.tone}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`w-9 h-9 rounded-xl ${m.tone} flex items-center justify-center border`}
                >
                  <m.icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-bold tabular-nums">{m.value}</p>
              <p className="text-xs mt-1 font-semibold opacity-80">{m.label}</p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className={`group block rounded-3xl p-6 bg-gradient-to-br ${a.gradient} text-white shadow-lg hover:shadow-xl transition-shadow`}
            >
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-2xl ${a.iconBg} backdrop-blur-sm flex items-center justify-center ring-1 ring-white/20`}>
                  <a.icon className="w-6 h-6" />
                </div>
                <Arrow className="w-5 h-5 opacity-60 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="mt-5 text-lg font-bold">
                {isRTL ? a.titleAr : a.titleEn}
              </h3>
              <p className="mt-1 text-sm text-white/90">
                {isRTL ? a.descAr : a.descEn}
              </p>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
