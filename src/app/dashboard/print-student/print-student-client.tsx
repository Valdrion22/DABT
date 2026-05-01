'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Printer,
  Search,
  CheckCircle2,
  QrCode,
  ArrowLeft,
  ArrowRight,
  XCircle,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { PrintWizard } from '@/features/print/components/print-wizard';
import type { CR100CardData } from '@/lib/print/types';
import { generateCardTokens } from '@/lib/api/server/mutations/student-affairs';
import type { SchoolInfo } from '@/lib/api/server/queries/student-affairs';

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
  card_token: string | null;
  student_id_number: string | null;
}

interface PrintStudentClientProps {
  school: SchoolInfo;
  schoolId: string;
  userId: string;
}

export function PrintStudentClient({ school, schoolId, userId }: PrintStudentClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const Back = isRTL ? ArrowRight : ArrowLeft;

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [pending, startTransition] = useTransition();
  const [showWizard, setShowWizard] = useState(false);
  const [studentsForPrint, setStudentsForPrint] = useState<CR100CardData[]>([]);

  const { data: students = [], isLoading, refetch } = useQuery({
    queryKey: ['print-student-search', schoolId, search],
    queryFn: async (): Promise<Student[]> => {
      const supabase = createClient();
      let q = supabase
        .from('students')
        .select(
          'id, full_name_ar, full_name_en, grade, section, card_token, student_id_number'
        )
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .order('full_name_ar')
        .limit(60);
      if (search.trim()) {
        q = q.or(
          `full_name_ar.ilike.%${search}%,full_name_en.ilike.%${search}%,student_id_number.ilike.%${search}%`
        );
      }
      const { data } = await q;
      return (data ?? []) as Student[];
    },
  });

  const selectedStudents = useMemo(
    () => students.filter((s) => selected.has(s.id)),
    [students, selected]
  );

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const selectAll = () => setSelected(new Set(students.map((s) => s.id)));
  const clearAll = () => setSelected(new Set());

  const handlePrint = () => {
    if (selectedStudents.length === 0) return;
    startTransition(async () => {
      let working = selectedStudents;
      const need = working.filter((s) => !s.card_token);
      if (need.length) {
        const res = await generateCardTokens(need.map((s) => s.id));
        if (!res.success) {
          alert(res.error || 'Failed to generate tokens');
          return;
        }
        const map = new Map((res.tokens ?? []).map((t) => [t.student_id, t.card_token]));
        working = working.map((s) =>
          map.has(s.id) ? { ...s, card_token: map.get(s.id)! } : s
        );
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

      setStudentsForPrint(cardsData);
      setShowWizard(true);
    });
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <Link
          href="/dashboard/cards"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <Back className="w-4 h-4" />
          {isRTL ? 'العودة للبطاقات' : 'Back to cards'}
        </Link>

        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <QrCode className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {isRTL ? 'طباعة بطاقات محددة' : 'Print selected cards'}
              </h1>
              <p className="text-slate-600 text-sm md:text-base">
                {isRTL
                  ? `${selected.size} طالب محدد للطباعة`
                  : `${selected.size} students selected for printing`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={selected.size === students.length ? clearAll : selectAll}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 hover:border-slate-300"
            >
              {selected.size === students.length && students.length > 0
                ? isRTL
                  ? 'إلغاء الكل'
                  : 'Clear all'
                : isRTL
                ? 'تحديد الكل'
                : 'Select all'}
            </button>
            <button
              onClick={handlePrint}
              disabled={selected.size === 0 || pending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 disabled:opacity-50 shadow"
            >
              <Printer className="w-4 h-4" />
              {pending
                ? isRTL
                  ? 'جاري الطباعة...'
                  : 'Printing...'
                : `${isRTL ? 'طباعة' : 'Print'} (${selected.size})`}
            </button>
          </div>
        </header>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="relative">
            <Search
              className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isRTL ? 'ابحث بالاسم أو رقم الطالب...' : 'Search by name or ID...'}
              className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm`}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            {isRTL ? 'جاري التحميل...' : 'Loading...'}
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white border border-slate-200">
            <p className="text-slate-500 text-sm">
              {isRTL ? 'لا توجد نتائج' : 'No results'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {students.map((s, i) => {
              const isSelected = selected.has(s.id);
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  onClick={() => toggle(s.id)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.015, 0.4) }}
                  className={`relative text-left rounded-2xl border-2 p-4 transition-all ${
                    isSelected
                      ? 'border-purple-500 bg-purple-50 shadow-md'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 text-white font-bold flex items-center justify-center shrink-0">
                      {(isRTL ? s.full_name_ar : s.full_name_en || s.full_name_ar).charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">
                        {isRTL ? s.full_name_ar : s.full_name_en || s.full_name_ar}
                      </p>
                      <p className="text-xs text-slate-500">
                        {isRTL ? `الصف ${s.grade} - ${s.section}` : `Grade ${s.grade} - ${s.section}`}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold">
                    {s.card_token ? (
                      <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {isRTL ? 'بطاقة جاهزة' : 'Ready'}
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-700 inline-flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        {isRTL ? 'سيُنشأ QR' : 'Will generate'}
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Print Wizard */}
      {showWizard && (
        <PrintWizard
          students={studentsForPrint}
          schoolId={schoolId}
          userId={userId}
          language={language}
          onClose={() => setShowWizard(false)}
          onPrintComplete={() => {
            setShowWizard(false);
            clearAll();
            refetch();
          }}
        />
      )}
    </div>
  );
}
