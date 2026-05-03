'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search,
  Heart,
  Plus,
  User as UserIcon,
  CalendarClock,
  ShieldCheck,
  Clock,
  Infinity as InfinityIcon,
  CalendarDays,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { HealthCardInlineForm } from '@/features/health-cards/components/health-card-inline-form';
import { HealthCardDisplay } from '@/features/students/components/health-card-display';
import type { HealthCardTemplateRow } from '@/lib/api/server/queries/student-affairs';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface Student {
  id: number;
  student_id_number: string | null;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
}

interface HealthCardsClientProps {
  schoolId: string;
  userId: string;
  role: string;
  templates: HealthCardTemplateRow[];
}

export function HealthCardsClient({ schoolId, userId, role, templates }: HealthCardsClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const queryClient = useQueryClient();

  useUnifiedRealtime({ schoolId, userId, role });

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Debounce search to avoid Supabase calls on every keystroke
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const { data: students = [], isLoading: searching } = useQuery({
    queryKey: ['health-cards-search', schoolId, debouncedSearch],
    queryFn: async (): Promise<Student[]> => {
      if (debouncedSearch.length < 2) return [];
      const supabase = createClient();
      const { data } = await supabase
        .from('students')
        .select('id, student_id_number, full_name_ar, full_name_en, grade, section')
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .or(
          `full_name_ar.ilike.%${debouncedSearch}%,full_name_en.ilike.%${debouncedSearch}%,student_id_number.ilike.%${debouncedSearch}%`
        )
        .limit(15);
      return (data ?? []) as Student[];
    },
    enabled: debouncedSearch.length >= 2,
  });

  const { data: cards = [], refetch: refetchCards } = useQuery({
    queryKey: ['health-cards', selectedStudent?.id],
    queryFn: async () => {
      if (!selectedStudent) return [];
      const supabase = createClient();
      const { data } = await supabase
        .from('health_cards')
        .select('*')
        .eq('school_id', schoolId)
        .eq('student_id', selectedStudent.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!selectedStudent,
  });

  const activeCount = cards.filter((c: any) => c.is_active).length;

  const handleCreated = () => {
    setShowForm(false);
    refetchCards();
    queryClient.invalidateQueries({ queryKey: ['health-cards', selectedStudent?.id] });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50 p-4 md:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <Heart className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {isRTL ? 'البطاقات الصحية' : 'Health Cards'}
              </h1>
              <p className="text-slate-600 text-sm md:text-base">
                {isRTL
                  ? 'صلاحيات صحية للطلاب — مؤقتة أو دائمة، مع صلاحيات واضحة'
                  : 'Student health permissions — temporary or permanent, with clear privileges'}
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
          {/* Search panel */}
          <aside className="lg:sticky lg:top-4 self-start space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">
                {isRTL ? 'البحث عن طالب' : 'Find a student'}
              </h2>
              <div className="relative">
                <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`} />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRTL ? 'اسم الطالب أو الرقم...' : 'Student name or ID...'}
                  className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm`}
                />
              </div>

              {searching && (
                <p className="mt-3 text-xs text-slate-500">
                  {isRTL ? 'جاري البحث...' : 'Searching...'}
                </p>
              )}

              <div className="mt-3 space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
                {students.map((s) => {
                  const active = selectedStudent?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedStudent(s);
                        setShowForm(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                        active
                          ? 'border-purple-400 bg-purple-50'
                          : 'border-transparent bg-slate-50 hover:bg-white hover:border-slate-200'
                      }`}
                    >
                      <p className="font-bold text-slate-900 text-sm">
                        {isRTL ? s.full_name_ar : s.full_name_en || s.full_name_ar}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isRTL ? `الصف ${s.grade} - ${s.section}` : `Grade ${s.grade} - ${s.section}`}
                        {s.student_id_number ? ` · ${s.student_id_number}` : ''}
                      </p>
                    </button>
                  );
                })}
                {searchQuery.trim().length >= 2 && !searching && students.length === 0 && (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    {isRTL ? 'لا توجد نتائج' : 'No results'}
                  </p>
                )}
                {searchQuery.trim().length < 2 && (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    {isRTL ? 'اكتب حرفين على الأقل للبحث' : 'Type 2+ characters to search'}
                  </p>
                )}
              </div>
            </div>

            {/* Legend */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                {isRTL ? 'دليل أنواع البطاقات' : 'Card types'}
              </h3>
              <ul className="space-y-2 text-xs">
                <LegendRow
                  icon={<Clock className="w-3.5 h-3.5" />}
                  badge={isRTL ? 'مؤقت' : 'TEMPORARY'}
                  badgeClasses="bg-amber-100 text-amber-800"
                  text={isRTL ? 'تنتهي بعد فترة قصيرة (1-30 يوم)' : 'Expires in a short window (1–30 days)'}
                />
                <LegendRow
                  icon={<CalendarDays className="w-3.5 h-3.5" />}
                  badge={isRTL ? 'سنوي' : 'YEARLY'}
                  badgeClasses="bg-blue-100 text-blue-800"
                  text={isRTL ? 'سارية حتى نهاية العام الدراسي' : 'Valid until end of school year'}
                />
                <LegendRow
                  icon={<InfinityIcon className="w-3.5 h-3.5" />}
                  badge={isRTL ? 'دائم' : 'PERMANENT'}
                  badgeClasses="bg-emerald-100 text-emerald-800"
                  text={isRTL ? 'حالة طبية مستمرة (بدون انتهاء)' : 'Chronic condition (no expiry)'}
                />
              </ul>
            </div>
          </aside>

          {/* Detail panel */}
          <main className="space-y-4">
            {!selectedStudent && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-3xl bg-white border border-dashed border-slate-300 p-12 text-center"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <UserIcon className="w-7 h-7 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {isRTL ? 'اختر طالباً للبدء' : 'Pick a student to begin'}
                </h3>
                <p className="text-sm text-slate-600">
                  {isRTL
                    ? 'استخدم البحث لتحديد طالب وعرض بطاقاته الصحية أو إنشاء بطاقة جديدة.'
                    : 'Search and select a student to view their cards or create a new one.'}
                </p>
              </motion.div>
            )}

            {selectedStudent && !showForm && (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white font-bold text-2xl">
                        {(isRTL ? selectedStudent.full_name_ar : selectedStudent.full_name_en || selectedStudent.full_name_ar).charAt(0)}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">
                          {isRTL ? selectedStudent.full_name_ar : selectedStudent.full_name_en || selectedStudent.full_name_ar}
                        </h2>
                        <p className="text-sm text-slate-600">
                          {isRTL
                            ? `الصف ${selectedStudent.grade} - ${selectedStudent.section}`
                            : `Grade ${selectedStudent.grade} - ${selectedStudent.section}`}
                          {selectedStudent.student_id_number ? ` · ${selectedStudent.student_id_number}` : ''}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" />
                            {isRTL
                              ? `${activeCount} بطاقة نشطة`
                              : `${activeCount} active`}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-slate-100 text-slate-700 inline-flex items-center gap-1">
                            <CalendarClock className="w-3 h-3" />
                            {isRTL
                              ? `${cards.length} إجمالي`
                              : `${cards.length} total`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowForm(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 shadow-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      {isRTL ? 'بطاقة جديدة' : 'New card'}
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6"
                >
                  {cards.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 flex items-center justify-center mb-3">
                        <Heart className="w-6 h-6 text-rose-500" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-1">
                        {isRTL ? 'لا توجد بطاقات صحية' : 'No health cards yet'}
                      </h3>
                      <p className="text-sm text-slate-600 mb-4">
                        {isRTL
                          ? 'أنشئ أول بطاقة لتحديد الصلاحيات والمدة بوضوح.'
                          : 'Create the first card to set duration and privileges clearly.'}
                      </p>
                      <button
                        onClick={() => setShowForm(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700"
                      >
                        <Plus className="w-4 h-4" />
                        {isRTL ? 'إنشاء بطاقة' : 'Create card'}
                      </button>
                    </div>
                  ) : (
                    <HealthCardDisplay healthCards={cards as any} isRTL={isRTL} />
                  )}
                </motion.div>
              </>
            )}

            {selectedStudent && showForm && (
              <HealthCardInlineForm
                studentId={selectedStudent.id}
                studentName={isRTL ? selectedStudent.full_name_ar : selectedStudent.full_name_en || selectedStudent.full_name_ar}
                templates={templates}
                onCreated={handleCreated}
                onCancel={() => setShowForm(false)}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function LegendRow({
  icon,
  badge,
  badgeClasses,
  text,
}: {
  icon: React.ReactNode;
  badge: string;
  badgeClasses: string;
  text: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full inline-flex items-center gap-1 shrink-0 ${badgeClasses}`}
      >
        {icon}
        {badge}
      </span>
      <span className="text-slate-600 leading-relaxed pt-0.5">{text}</span>
    </li>
  );
}
