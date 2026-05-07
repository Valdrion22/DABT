'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { Search, Printer, CheckCircle2, QrCode, RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateCardsPrintHTML, type DABTCardData } from '@/lib/print/dabt-card-generator';
import { useTranslation } from '@/lib/i18n';

interface Student {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  grade: string;
  section: string;
  student_id_number: string | null;
  card?: {
    id: string;
    card_number: string;
    status: string;
  };
}

interface StudentCardsClientProps {
  schoolId: string;
  userId: string;
  school: {
    nameAr: string;
    nameEn: string;
    logoUrl: string | null;
  };
}

export function StudentCardsClient({ schoolId, school }: StudentCardsClientProps) {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const queryClient = useQueryClient();

  // Fetch students with cards
  const { data: students = [], isLoading } = useQuery({
    queryKey: ['student-cards', schoolId, search, gradeFilter, sectionFilter],
    queryFn: async (): Promise<Student[]> => {
      const supabase = createClient();
      
      let query = supabase
        .from('students')
        .select(`
          id,
          full_name_ar,
          full_name_en,
          grade,
          section,
          student_id_number,
          student_cards!inner (
            id,
            card_number,
            status
          )
        `)
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .eq('is_deleted', false)
        .eq('student_cards.status', 'active')
        .order('full_name_ar');

      if (search.trim()) {
        query = query.or(
          `full_name_ar.ilike.%${search}%,full_name_en.ilike.%${search}%,student_id_number.ilike.%${search}%`
        );
      }

      if (gradeFilter !== 'all') {
        query = query.eq('grade', gradeFilter);
      }

      if (sectionFilter !== 'all') {
        query = query.eq('section', sectionFilter);
      }

      const { data, error } = await query.limit(100);
      
      if (error) throw error;
      
      return (data || []).map((s: any) => ({
        id: s.id,
        full_name_ar: s.full_name_ar,
        full_name_en: s.full_name_en,
        grade: s.grade,
        section: s.section,
        student_id_number: s.student_id_number,
        card: s.student_cards?.[0] || null
      }));
    },
    staleTime: 30000
  });

  // Generate cards mutation
  const generateMutation = useMutation({
    mutationFn: async ({ studentIds, reissue }: { studentIds: number[]; reissue: boolean }) => {
      const res = await fetch('/api/student-affairs/generate-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentIds, reissue })
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to generate cards');
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-cards'] });
    }
  });

  // Print cards
  const handlePrint = async (reissue: boolean = false) => {
    if (selected.size === 0) return;
    
    try {
      const studentIds = Array.from(selected);
      
      // Generate cards
      const result = await generateMutation.mutateAsync({ studentIds, reissue });
      
      if (!result.success || !result.cards) {
        throw new Error('Failed to generate cards');
      }
      
      // Prepare card data
      const cardsData: DABTCardData[] = result.cards.map((card: any) => {
        const student = students.find(s => s.id === card.studentId);
        if (!student) throw new Error(`Student ${card.studentId} not found`);
        
        return {
          cardId: card.cardId,
          cardNumber: card.cardNumber,
          studentId: student.id,
          fullNameAr: student.full_name_ar,
          fullNameEn: student.full_name_en || student.full_name_ar,
          grade: student.grade,
          section: student.section,
          studentIdNumber: student.student_id_number || undefined,
          schoolNameAr: school.nameAr,
          schoolNameEn: school.nameEn,
          schoolLogoUrl: school.logoUrl || undefined
        };
      });
      
      // Generate print HTML
      const html = await generateCardsPrintHTML(cardsData, language as 'ar' | 'en');
      
      // Open print window
      const printWindow = window.open('_blank');
      if (!printWindow) {
        throw new Error('Failed to open print window');
      }
      
      printWindow.document.write(html);
      printWindow.document.close();
      
      // Clear selection
      setSelected(new Set());
      
    } catch (error) {

      
      console.error('Print error:', error);
      alert(
        error instanceof Error
          ? error.message
          : isRTL
          ? 'فشلت الطباعة'
          : 'Printing failed'
      );
    }
  };

  const selectedStudents = useMemo(
    () => students.filter(s => selected.has(s.id)),
    [students, selected]
  );

  const toggle = (id: number) => {
    setSelected((prev: Set<number>) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(students.map(s => s.id)));
  const clearAll = () => setSelected(new Set());

  // Get unique grades/sections
  const grades = useMemo(() => {
    const unique = new Set(students.map(s => s.grade));
    return Array.from(unique).sort();
  }, [students]);

  const sections = useMemo(() => {
    const unique = new Set(students.map(s => s.section));
    return Array.from(unique).sort();
  }, [students]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 p-4 md:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">
              <QrCode className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {isRTL ? 'طباعة بطاقات الطلاب' : 'Print Student Cards'}
              </h1>
              <p className="text-slate-600 text-sm">
                {isRTL
                  ? `${selected.size} طالب محدد للطباعة`
                  : `${selected.size} selected for printing`}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={selected.size === students.length ? clearAll : selectAll}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white border-2 border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all shadow-sm"
            >
              {selected.size === students.length && students.length > 0
                ? isRTL ? 'إلغاء تحديد الكل' : 'Deselect all'
                : isRTL ? 'تحديد الكل' : 'Select all'}
            </button>
            
            <button
              onClick={() => handlePrint(false)}
              disabled={selected.size === 0 || generateMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-shadow"
            >
              <Printer className="w-4 h-4" />
              {generateMutation.isPending
                ? isRTL ? 'جاري الطباعة...' : 'Printing...'
                : isRTL ? `طباعة (${selected.size})` : `Print (${selected.size})`}
            </button>
            
            {selected.size > 0 && (
              <button
                onClick={() => handlePrint(true)}
                disabled={generateMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-bold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-shadow"
              >
                <RefreshCw className="w-4 h-4" />
                {isRTL ? 'إعادة إصدار' : 'Reissue'}
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400`} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isRTL ? 'ابحث بالاسم أو رقم الطالب...' : 'Search by name or student ID...'}
              className={`w-full ${isRTL ? 'pr-11 pl-4' : 'pl-11 pr-4'} py-3.5 rounded-xl border-2 border-transparent bg-slate-50 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100 outline-none text-sm font-medium transition-all`}
            />
          </div>
          
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-4 py-3.5 rounded-xl border-2 border-transparent bg-slate-50 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100 outline-none text-sm font-medium transition-all"
          >
            <option value="all">{isRTL ? 'جميع الصفوف' : 'All grades'}</option>
            {grades.map(g => (
              <option key={g} value={g}>{isRTL ? `الصف ${g}` : `Grade ${g}`}</option>
            ))}
          </select>
          
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="px-4 py-3.5 rounded-xl border-2 border-transparent bg-slate-50 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100 outline-none text-sm font-medium transition-all"
          >
            <option value="all">{isRTL ? 'جميع الشعب' : 'All sections'}</option>
            {sections.map(s => (
              <option key={s} value={s}>{isRTL ? `شعبة ${s}` : `Section ${s}`}</option>
            ))}
          </select>
        </div>

        {/* Students Grid */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="w-12 h-12 mx-auto mb-4 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            <p className="text-slate-500 text-sm font-medium">
              {isRTL ? 'جاري التحميل...' : 'Loading...'}
            </p>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-white border-2 border-dashed border-slate-300">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-600 text-base font-semibold mb-1">
              {isRTL ? 'لا توجد نتائج' : 'No results found'}
            </p>
            <p className="text-slate-500 text-sm">
              {isRTL ? 'جرّب كلمات بحث مختلفة' : 'Try a different search'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {students.map((s) => {
              const isSelected = selected.has(s.id);
              const hasCard = !!s.card;
              
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  onClick={() => toggle(s.id)}
                  className={`relative ${isRTL ? 'text-right' : 'text-left'} rounded-2xl border-2 p-5 transition-all ${
                    isSelected
                      ? 'border-primary-500 bg-gradient-to-br from-primary-50 to-purple-50 shadow-lg shadow-primary-200/50'
                      : 'border-slate-200 bg-white hover:border-primary-300 hover:shadow-md'
                  }`}
                  whileTap={{ scale: 0.98 }}
                >
                  {isSelected && (
                    <span className={`absolute top-3 ${isRTL ? 'left-3' : 'right-3'} w-7 h-7 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white flex items-center justify-center shadow-lg`}>
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl ${isSelected ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'bg-gradient-to-br from-primary-400 to-purple-500'} text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-md`}>
                      {s.full_name_ar.charAt(0)}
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
                    {hasCard ? (
                      <span className="px-2.5 py-1.5 rounded-lg bg-success-50 text-success-700 inline-flex items-center gap-1.5 text-[11px] font-bold border border-success-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isRTL ? 'بطاقة نشطة' : 'Active card'}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1.5 rounded-lg bg-warning-50 text-warning-700 inline-flex items-center gap-1.5 text-[11px] font-bold border border-warning-200">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {isRTL ? 'لا توجد بطاقة' : 'No card'}
                      </span>
                    )}
                  </div>
                  
                  {s.card && (
                    <p className="mt-2 text-[10px] text-slate-500 font-mono">
                      {s.card.card_number}
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
