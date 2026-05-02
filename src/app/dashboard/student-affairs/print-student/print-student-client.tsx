'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Printer, QrCode, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateCR100PrintHTML } from '@/lib/print/cr100-card-generator';
import type { CR100CardData } from '@/lib/print/cr100-card-generator';

interface PrintStudentClientProps {
  schoolId: string;
  school: {
    name_ar: string;
    name_en: string;
    logo_url: string | null;
  };
}

export function PrintStudentClient({ schoolId, school }: PrintStudentClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());
  const [isPrinting, setIsPrinting] = useState(false);

  const { data: students, isLoading } = useQuery({
    queryKey: ['students-for-print', schoolId, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      
      const response = await fetch(`/api/student-affairs/students?${params}`);
      if (!response.ok) throw new Error('Failed to fetch students');
      const result = await response.json();
      return result.data;
    },
    staleTime: 5 * 60 * 1000, // 5 min
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const generateTokensMutation = useMutation({
    mutationFn: async (studentIds: number[]) => {
      const response = await fetch('/api/student-affairs/cards/generate-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_ids: studentIds }),
      });
      if (!response.ok) throw new Error('Failed to generate tokens');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students-for-print'] });
    },
  });

  const handlePrint = async () => {
    const studentsToPrint = students?.filter((s: any) => selectedStudents.has(s.id)) || [];
    
    if (studentsToPrint.length === 0) return;

    setIsPrinting(true);
    try {
      // Generate tokens if needed
      const studentsNeedingTokens = studentsToPrint.filter((s: any) => !s.card_token);
      if (studentsNeedingTokens.length > 0) {
        await generateTokensMutation.mutateAsync(studentsNeedingTokens.map((s: any) => s.id));
      }

      // Refresh to get tokens
      await queryClient.invalidateQueries({ queryKey: ['students-for-print'] });
      const refreshedStudents = await queryClient.fetchQuery({
        queryKey: ['students-for-print', schoolId, searchQuery],
      }) as any[];

      const studentsWithTokens = refreshedStudents.filter((s: any) => selectedStudents.has(s.id));

      // Generate print HTML with real QR codes
      const printHTML = await generateCR100PrintHTML(
        studentsWithTokens.map((s: any) => ({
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
        } as CR100CardData)),
        language as 'ar' | 'en'
      );

      // Open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(printHTML);
        printWindow.document.close();
      }
    } catch (error) {
      console.error('Print error:', error);
    } finally {
      setIsPrinting(false);
    }
  };

  const toggleStudent = (id: number) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedStudents(newSelected);
  };

  const selectAll = () => {
    if (students) {
      setSelectedStudents(new Set(students.map((s: any) => s.id)));
    }
  };

  const clearSelection = () => {
    setSelectedStudents(new Set());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'طباعة بطاقات الطلاب' : 'Print Student Cards'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? `${selectedStudents.size} طالب محدد`
                : `${selectedStudents.size} students selected`}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs/cards')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'بحث عن طالب...' : 'Search student...'}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={selectAll}>
                {language === 'ar' ? 'تحديد الكل' : 'Select All'}
              </Button>
              <Button variant="outline" onClick={clearSelection}>
                {language === 'ar' ? 'إلغاء التحديد' : 'Clear'}
              </Button>
              <Button
                onClick={handlePrint}
                disabled={selectedStudents.size === 0 || isPrinting}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Printer className="w-4 h-4 mr-2" />
                {isPrinting
                  ? (language === 'ar' ? 'جاري التحضير...' : 'Preparing...')
                  : (language === 'ar' ? 'طباعة' : 'Print')} ({selectedStudents.size})
              </Button>
            </div>
          </div>
        </div>

        {/* Students Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : students && students.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {students.map((student: any, index: number) => (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => toggleStudent(student.id)}
                className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedStudents.has(student.id)
                    ? 'border-purple-500 bg-purple-50 shadow-lg'
                    : 'border-slate-200 bg-white hover:border-purple-300 hover:shadow-md'
                }`}
              >
                {selectedStudents.has(student.id) && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                )}

                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold">
                    {(language === 'ar' ? student.full_name_ar : student.full_name_en).charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 truncate">
                      {language === 'ar' ? student.full_name_ar : student.full_name_en}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {language === 'ar' ? `${student.grade} - ${student.section}` : `Grade ${student.grade} - ${student.section}`}
                    </p>
                  </div>
                </div>

                {student.card_token ? (
                  <div className="flex items-center gap-2 text-xs text-green-600">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{language === 'ar' ? 'جاهز للطباعة' : 'Ready to print'}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-amber-600">
                    <QrCode className="w-3 h-3" />
                    <span>{language === 'ar' ? 'سيتم إنشاء QR' : 'QR will be generated'}</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <QrCode className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600">
              {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
