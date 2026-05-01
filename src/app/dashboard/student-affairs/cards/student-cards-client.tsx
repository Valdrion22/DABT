'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  QrCode, Search, Printer, CheckCircle2, XCircle, 
  Calendar, Users, Filter 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { generateCR100PrintHTML } from '@/lib/print/cr100-card-generator';
import type { CR100CardData } from '@/lib/print/cr100-card-generator';

interface StudentCardsClientProps {
  schoolId: string;
  school: {
    name_ar: string;
    name_en: string;
    logo_url: string | null;
  };
}

export function StudentCardsClient({ schoolId, school }: StudentCardsClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());
  const [isPrinting, setIsPrinting] = useState(false);
  const [cardsPerPage, setCardsPerPage] = useState<6 | 8>(8);

  const { data: studentsData, isLoading } = useQuery({
    queryKey: ['student-cards', schoolId, searchQuery, gradeFilter, sectionFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (gradeFilter !== 'all') params.append('grade', gradeFilter);
      if (sectionFilter !== 'all') params.append('section', sectionFilter);
      
      const response = await fetch(`/api/student-affairs/students?${params}`);
      if (!response.ok) throw new Error('Failed to fetch students');
      return response.json();
    },
  });

  const students = studentsData?.data || [];

  const generateTokensMutation = useMutation({
    mutationFn: async (studentIds: number[]) => {
      const response = await fetch('/api/student-affairs/cards/generate-tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_ids: studentIds }),
      });
      if (!response.ok) throw new Error('Failed to generate tokens');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-cards'] });
    },
  });

  const logPrintMutation = useMutation({
    mutationFn: async (studentIds: number[]) => {
      const response = await fetch('/api/student-affairs/cards/log-print', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_ids: studentIds }),
      });
      if (!response.ok) throw new Error('Failed to log print');
      return response.json();
    },
  });

  const handleSelectAll = () => {
    if (selectedStudents.size === students.length) {
      setSelectedStudents(new Set());
    } else {
      setSelectedStudents(new Set(students.map((s: any) => s.id)));
    }
  };

  const handleSelectStudent = (studentId: number) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(studentId)) {
      newSelected.delete(studentId);
    } else {
      newSelected.add(studentId);
    }
    setSelectedStudents(newSelected);
  };

  const handlePrintSelected = async () => {
    if (selectedStudents.size === 0) return;

    setIsPrinting(true);
    try {
      const selectedStudentsList = students.filter((s: any) => selectedStudents.has(s.id));
      
      // Generate tokens for students without them
      const needTokens = selectedStudentsList.filter((s: any) => !s.card_token);
      if (needTokens.length > 0) {
        await generateTokensMutation.mutateAsync(needTokens.map((s: any) => s.id));
        await queryClient.invalidateQueries({ queryKey: ['student-cards'] });
      }

      // Get refreshed data
      const refreshedData = await queryClient.fetchQuery({
        queryKey: ['student-cards', schoolId, searchQuery, gradeFilter, sectionFilter],
      }) as any;
      
      const refreshedStudents = refreshedData.data.filter((s: any) => selectedStudents.has(s.id));

      // Generate print HTML
      const printHTML = await generateCR100PrintHTML(
        refreshedStudents.map((s: any) => ({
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
          academic_year: '2025-2026',
        } as CR100CardData)),
        language as 'ar' | 'en',
        cardsPerPage
      );

      // Open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printHTML);
        printWindow.document.close();
        
        // Log print
        await logPrintMutation.mutateAsync(Array.from(selectedStudents));
        setSelectedStudents(new Set());
      }
    } finally {
      setIsPrinting(false);
    }
  };

  const grades = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  const sections = ['A', 'B', 'C', 'D', 'E', 'F'];

  const studentsWithCards = students.filter((s: any) => s.card_token).length;
  const studentsWithoutCards = students.filter((s: any) => !s.card_token).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'بطاقات الطلاب' : 'Student Cards'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? `${students.length} طالب • ${selectedStudents.size} محدد`
                : `${students.length} students • ${selectedStudents.size} selected`}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs')}>
            {language === 'ar' ? 'العودة' : 'Back'}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border-2 border-slate-200 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? 'إجمالي الطلاب' : 'Total Students'}
                </p>
                <p className="text-2xl font-bold text-slate-800">{students.length}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border-2 border-green-200 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? 'لديهم بطاقات' : 'With Cards'}
                </p>
                <p className="text-2xl font-bold text-green-600">{studentsWithCards}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border-2 border-amber-200 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">
                  {language === 'ar' ? 'بدون بطاقات' : 'Without Cards'}
                </p>
                <p className="text-2xl font-bold text-amber-600">{studentsWithoutCards}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filters & Actions */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'بحث' : 'Search'}
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'اسم الطالب...' : 'Student name...'}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'الصف' : 'Grade'}
              </label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'الكل' : 'All'}</option>
                {grades.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'الشعبة' : 'Section'}
              </label>
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value="all">{language === 'ar' ? 'الكل' : 'All'}</option>
                {sections.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {language === 'ar' ? 'بطاقات/صفحة' : 'Cards/Page'}
              </label>
              <select
                value={cardsPerPage}
                onChange={(e) => setCardsPerPage(Number(e.target.value) as 6 | 8)}
                className="w-full px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none"
              >
                <option value={6}>6 {language === 'ar' ? 'بطاقات' : 'cards'}</option>
                <option value={8}>8 {language === 'ar' ? 'بطاقات' : 'cards'}</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <Button
                onClick={handleSelectAll}
                variant="outline"
                className="flex-1"
              >
                <Filter className="w-4 h-4 mr-2" />
                {selectedStudents.size === students.length
                  ? (language === 'ar' ? 'إلغاء الكل' : 'Deselect All')
                  : (language === 'ar' ? 'تحديد الكل' : 'Select All')}
              </Button>
            </div>
          </div>

          {selectedStudents.size > 0 && (
            <div className="flex items-center justify-between p-4 rounded-xl bg-purple-50 border-2 border-purple-200">
              <p className="font-semibold text-purple-900">
                {language === 'ar' 
                  ? `${selectedStudents.size} طالب محدد`
                  : `${selectedStudents.size} students selected`}
              </p>
              <Button
                onClick={handlePrintSelected}
                disabled={isPrinting}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Printer className="w-5 h-5 mr-2" />
                {isPrinting
                  ? (language === 'ar' ? 'جاري الطباعة...' : 'Printing...')
                  : (language === 'ar' ? 'طباعة المحدد' : 'Print Selected')}
              </Button>
            </div>
          )}
        </div>

        {/* Students Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : students.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student: any, index: number) => (
              <StudentCardItem
                key={student.id}
                student={student}
                index={index}
                language={language}
                isSelected={selectedStudents.has(student.id)}
                onSelect={() => handleSelectStudent(student.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Users className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600">
              {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StudentCardItem({ 
  student, 
  index, 
  language, 
  isSelected, 
  onSelect 
}: { 
  student: any; 
  index: number; 
  language: string; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02 }}
      onClick={onSelect}
      className={`bg-white rounded-2xl border-2 p-6 cursor-pointer transition-all ${
        isSelected 
          ? 'border-purple-500 bg-purple-50' 
          : 'border-slate-200 hover:border-purple-300'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold text-lg">
            {(language === 'ar' ? student.full_name_ar : student.full_name_en).charAt(0)}
          </div>
          <div>
            <h3 className="font-bold text-slate-800">
              {language === 'ar' ? student.full_name_ar : student.full_name_en}
            </h3>
            <p className="text-sm text-slate-600">
              {student.grade} - {student.section}
            </p>
          </div>
        </div>
        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
          isSelected 
            ? 'bg-purple-600 border-purple-600' 
            : 'border-slate-300'
        }`}>
          {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm">
        {student.card_token ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-green-700 font-semibold">
              {language === 'ar' ? 'لديه بطاقة' : 'Has Card'}
            </span>
          </>
        ) : (
          <>
            <XCircle className="w-4 h-4 text-amber-600" />
            <span className="text-amber-700 font-semibold">
              {language === 'ar' ? 'بحاجة لبطاقة' : 'Needs Card'}
            </span>
          </>
        )}
      </div>

      {student.card_printed_at && (
        <div className="flex items-center gap-2 text-xs text-slate-600 mt-2">
          <Calendar className="w-3 h-3" />
          <span>
            {language === 'ar' ? 'طُبعت: ' : 'Printed: '}
            {new Date(student.card_printed_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
          </span>
        </div>
      )}
    </motion.div>
  );
}
