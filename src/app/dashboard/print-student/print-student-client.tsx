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
    staleTime: 5 * 60 * 1000, // 5 min
    refetchOnWindowFocus: false,
    refetchOnMount: false,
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
      className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <Link
          href="/dashboard/cards"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors"
        >
          <Back className="w-4 h-4" />
          {isRTL ? 'العودة للبطاقات' : 'Back to cards'}
        </Link>

        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-blue flex items-center justify-center shadow-lg shadow-primary-500/30">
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
            <motion.button
              onClick={selected.size === students.length ? clearAll : selectAll}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white border-2 border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all shadow-sm"
            >
              {selected.size === students.length && students.length > 0
                ? isRTL
                  ? 'إلغاء الكل'
                  : 'Clear all'
                : isRTL
                ? 'تحديد الكل'
                : 'Select all'}
            </motion.button>
            <motion.button
              onClick={handlePrint}
              disabled={selected.size === 0 || pending}
              whileHover={{ scale: selected.size === 0 ? 1 : 1.02 }}
              whileTap={{ scale: selected.size === 0 ? 1 : 0.98 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-purple text-white text-sm font-bold hover:shadow-glow-purple disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all"
            >
              <Printer className="w-4 h-4" />
              {pending
                ? isRTL
                  ? 'جاري الطباعة...'
                  : 'Printing...'
                : `${isRTL ? 'طباعة' : 'Print'} (${selected.size})`}
            </motion.button>
          </div>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white border-2 border-slate-200 shadow-md p-4 hover:shadow-lg transition-shadow"
        >
          <div className="relative">
            <Search
              className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400`}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isRTL ? 'ابحث بالاسم أو رقم الطالب...' : 'Search by name or ID...'}
              className={`w-full ${isRTL ? 'pr-11 pl-4' : 'pl-11 pr-4'} py-3.5 rounded-xl border-2 border-transparent bg-slate-50 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100 outline-none text-sm font-medium transition-all`}
            />
          </div>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-16">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 mx-auto mb-4 border-4 border-primary-200 border-t-primary-600 rounded-full"
            />
            <p className="text-slate-500 text-sm font-medium">
              {isRTL ? 'جاري التحميل...' : 'Loading...'}
            </p>
          </div>
        ) : students.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 rounded-2xl bg-white border-2 border-dashed border-slate-300"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-600 text-base font-semibold mb-1">
              {isRTL ? 'لا توجد نتائج' : 'No results found'}
            </p>
            <p className="text-slate-500 text-sm">
              {isRTL ? 'جرب البحث بكلمات مختلفة' : 'Try searching with different keywords'}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {students.map((s, i) => {
              const isSelected = selected.has(s.id);
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  onClick={() => toggle(s.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.5), type: "spring", stiffness: 300, damping: 24 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative text-left rounded-2xl border-2 p-5 transition-all ${
                    isSelected
                      ? 'border-primary-500 bg-gradient-to-br from-primary-50 to-purple-50 shadow-lg shadow-primary-200/50'
                      : 'border-slate-200 bg-white hover:border-primary-300 hover:shadow-md'
                  }`}
                >
                  {isSelected && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-3 right-3 w-7 h-7 rounded-full bg-gradient-purple text-white flex items-center justify-center shadow-lg"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </motion.span>
                  )}
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl ${isSelected ? 'bg-gradient-purple' : 'bg-gradient-to-br from-primary-400 to-purple-500'} text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-md`}>
                      {(isRTL ? s.full_name_ar : s.full_name_en || s.full_name_ar).charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-slate-900 truncate mb-0.5">
                        {isRTL ? s.full_name_ar : s.full_name_en || s.full_name_ar}
                      </p>
                      <p className="text-xs text-slate-600 font-medium">
                        {isRTL ? `الصف ${s.grade} - ${s.section}` : `Grade ${s.grade} - ${s.section}`}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    {s.card_token ? (
                      <span className="px-2.5 py-1.5 rounded-lg bg-success-50 text-success-700 inline-flex items-center gap-1.5 text-[11px] font-bold border border-success-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isRTL ? 'بطاقة جاهزة' : 'Ready'}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1.5 rounded-lg bg-warning-50 text-warning-700 inline-flex items-center gap-1.5 text-[11px] font-bold border border-warning-200">
                        <QrCode className="w-3.5 h-3.5" />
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
