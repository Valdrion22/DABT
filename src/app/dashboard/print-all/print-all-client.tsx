'use client';

import { useState, useTransition } from 'react';
import { motion } from 'framer-motion';
import {
  Printer,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import { generateCR100PrintHTML } from '@/lib/print/cr100-card-generator';
import type { CR100CardData } from '@/lib/print/cr100-card-generator';
import {
  generateCardTokens,
  logCardPrint,
} from '@/lib/api/server/mutations/student-affairs';
import type {
  SchoolInfo,
  StudentLite,
} from '@/lib/api/server/queries/student-affairs';

interface PrintAllClientProps {
  school: SchoolInfo;
  initialStudents: StudentLite[];
}

export function PrintAllClient({ school, initialStudents }: PrintAllClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const Back = isRTL ? ArrowRight : ArrowLeft;

  const [students, setStudents] = useState<StudentLite[]>(initialStudents);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const withTokens = students.filter((s) => !!s.card_token).length;
  const withoutTokens = students.length - withTokens;

  const handlePrint = () => {
    setError(null);
    startTransition(async () => {
      try {
        let working = students;
        const need = working.filter((s) => !s.card_token);
        if (need.length) {
          const res = await generateCardTokens(need.map((s) => s.id));
          if (!res.success) {
            setError(res.error || 'Failed to generate tokens');
            return;
          }
          const map = new Map(
            (res.tokens ?? []).map((t) => [t.student_id, t.card_token])
          );
          working = working.map((s) =>
            map.has(s.id) ? { ...s, card_token: map.get(s.id)! } : s
          );
          setStudents(working);
        }

        const cardsData: CR100CardData[] = working.map((s) => ({
          id: s.id,
          full_name_ar: s.full_name_ar,
          full_name_en: s.full_name_en || s.full_name_ar,
          grade: s.grade,
          section: s.section,
          student_id_number: s.student_id_number || undefined,
          card_token: s.card_token!,
          school_name_ar: school.name_ar,
          school_name_en: school.name_en,
          school_logo_url: school.logo_url || undefined,
        }));

        const html = await generateCR100PrintHTML(cardsData, language);

        const win = window.open('', '_blank');
        if (win) {
          win.document.open();
          win.document.write(html);
          win.document.close();
          await logCardPrint(working.map((s) => s.id));
        }
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Print failed');
      }
    });
  };

  const stats = [
    {
      label: isRTL ? 'إجمالي الطلاب' : 'Total students',
      value: students.length,
      icon: Users,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: isRTL ? 'جاهزة للطباعة' : 'Ready to print',
      value: withTokens,
      icon: CheckCircle2,
      tone: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: isRTL ? 'تحتاج إنشاء QR' : 'Need QR generation',
      value: withoutTokens,
      icon: AlertCircle,
      tone: 'bg-amber-100 text-amber-700',
    },
  ];

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/cards"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <Back className="w-4 h-4" />
            {isRTL ? 'العودة للبطاقات' : 'Back to cards'}
          </Link>
        </div>

        <header className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Printer className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {isRTL ? 'طباعة جميع البطاقات' : 'Print all cards'}
            </h1>
            <p className="text-slate-600 text-sm md:text-base">
              {isRTL
                ? 'أنشئ وأطبع بطاقات QR لكل الطلاب الفعّالين في المدرسة دفعة واحدة.'
                : 'Generate and print QR cards for every active student in one batch.'}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"
            >
              <div
                className={`w-10 h-10 rounded-xl ${s.tone} flex items-center justify-center mb-3`}
              >
                <s.icon className="w-5 h-5" />
              </div>
              <p className="text-3xl font-bold text-slate-900 tabular-nums">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1 font-semibold">{s.label}</p>
            </motion.div>
          ))}
        </section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center"
        >
          <div className="w-16 h-16 rounded-2xl mx-auto bg-purple-100 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {isRTL ? 'جاهز للطباعة' : 'Ready to print'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {isRTL
              ? `سيتم إنشاء ${withoutTokens} رمز QR جديد وفتح صفحة طباعة لـ ${students.length} طالب.`
              : `Will generate ${withoutTokens} new QR codes and open a print sheet for ${students.length} students.`}
          </p>
          <button
            onClick={handlePrint}
            disabled={pending || students.length === 0}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Printer className="w-4 h-4" />
            {pending
              ? isRTL
                ? 'جاري التحضير...'
                : 'Preparing...'
              : isRTL
              ? 'بدء الطباعة'
              : 'Print all'}
          </button>
          {error && (
            <p className="mt-4 text-sm text-rose-600 font-semibold">{error}</p>
          )}
        </motion.section>
      </div>
    </div>
  );
}
