'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Printer, Users, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateCR100PrintHTML } from '@/lib/print/cr100-card-generator';
import type { CR100CardData } from '@/lib/print/cr100-card-generator';

interface PrintAllClientProps {
  schoolId: string;
  school: {
    name_ar: string;
    name_en: string;
    logo_url: string | null;
  };
}

export function PrintAllClient({ schoolId, school }: PrintAllClientProps) {
  const { language } = useTranslation();
  const router = useRouter();
  const [isPrinting, setIsPrinting] = useState(false);
  const [cardsPerPage, setCardsPerPage] = useState<6 | 8>(8);

  const { data: students, isLoading } = useQuery({
    queryKey: ['all-students', schoolId],
    queryFn: async () => {
      const response = await fetch('/api/student-affairs/students?all=true');
      if (!response.ok) throw new Error('Failed to fetch students');
      const result = await response.json();
      return result.data;
    },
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
  });

  const handlePrintAll = async () => {
    if (!students || students.length === 0) return;

    setIsPrinting(true);
    try {
      // Generate tokens for students without them
      const studentsNeedingTokens = students.filter((s: any) => !s.card_token);
      if (studentsNeedingTokens.length > 0) {
        await generateTokensMutation.mutateAsync(studentsNeedingTokens.map((s: any) => s.id));
        
        // Refetch to get updated tokens
        const response = await fetch('/api/student-affairs/students?all=true');
        const result = await response.json();
        const updatedStudents = result.data;
        
        // Generate print HTML with real QR codes
        const printHTML = await generateCR100PrintHTML(
          updatedStudents.map((s: any) => ({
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
          { cardsPerPage, selectedSlots: [] }
        );

        // Open print window
        const printWindow = window.open('_blank');
        if (printWindow) {
          printWindow.document.open();
          printWindow.document.write(printHTML);
          printWindow.document.close();
        }
      } else {
        // All students have tokens, print directly
        const printHTML = await generateCR100PrintHTML(
          students.map((s: any) => ({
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
          { cardsPerPage, selectedSlots: [] }
        );

        const printWindow = window.open('_blank');
        if (printWindow) {
          printWindow.document.open();
          printWindow.document.write(printHTML);
          printWindow.document.close();
        }
      }
    } catch (error) {

      console.error('Print error:', error);
    } finally {
      setIsPrinting(false);
    }
  };

  const studentsWithTokens = students?.filter((s: any) => s.card_token).length || 0;
  const studentsWithoutTokens = (students?.length || 0) - studentsWithTokens;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {language === 'ar' ? 'طباعة جميع البطاقات' : 'Print All Cards'}
            </h1>
            <p className="text-slate-600 mt-1">
              {language === 'ar' 
                ? `${students?.length || 0} طالب`
                : `${students?.length || 0} students`}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard/student-affairs/cards')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'عودة' : 'Back'}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white rounded-2xl border-2 border-slate-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800 mb-1">{students?.length || 0}</p>
            <p className="text-sm text-slate-600">
              {language === 'ar' ? 'إجمالي الطلاب' : 'Total Students'}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="p-6 bg-white rounded-2xl border-2 border-green-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-green-600 mb-1">{studentsWithTokens}</p>
            <p className="text-sm text-slate-600">
              {language === 'ar' ? 'جاهز للطباعة' : 'Ready to Print'}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 bg-white rounded-2xl border-2 border-amber-200"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-amber-600 mb-1">{studentsWithoutTokens}</p>
            <p className="text-sm text-slate-600">
              {language === 'ar' ? 'يحتاج QR' : 'Needs QR'}
            </p>
          </motion.div>
        </div>

        {/* Print Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-8 bg-white rounded-2xl border-2 border-slate-200"
        >
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto">
                <Printer className="w-8 h-8 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">
                  {language === 'ar' ? 'طباعة جميع البطاقات' : 'Print All Cards'}
                </h2>
                <p className="text-slate-600">
                  {language === 'ar' 
                    ? `سيتم إنشاء ${studentsWithoutTokens} رمز QR جديد وطباعة ${students?.length || 0} بطاقة`
                    : `Will generate ${studentsWithoutTokens} new QR codes and print ${students?.length || 0} cards`}
                </p>
              </div>
            </div>
            
            {/* Cards Per Page Selector */}
            <div className="max-w-xs mx-auto">
              <label className="block text-sm font-semibold text-slate-700 mb-2 text-center">
                {language === 'ar' ? 'بطاقات لكل صفحة' : 'Cards Per Page'}
              </label>
              <select
                value={cardsPerPage}
                onChange={(e) => setCardsPerPage(Number(e.target.value) as 6 | 8)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-400 focus:outline-none text-center font-semibold"
              >
                <option value={6}>6 {language === 'ar' ? 'بطاقات' : 'cards'}</option>
                <option value={8}>8 {language === 'ar' ? 'بطاقات' : 'cards'} ({language === 'ar' ? 'موصى به' : 'recommended'})</option>
              </select>
            </div>
            
            <div className="text-center">
              <Button
                onClick={handlePrintAll}
                disabled={isLoading || isPrinting || !students || students.length === 0}
                className="bg-purple-600 hover:bg-purple-700 px-8 py-6 text-lg"
              >
                <Printer className="w-5 h-5 mr-2" />
                {isPrinting
                  ? (language === 'ar' ? 'جاري التحضير...' : 'Preparing...')
                  : (language === 'ar' ? 'طباعة الكل' : 'Print All')}
              </Button>
            </div>
          </div>
        </motion.div>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        )}
      </div>
    </div>
  );
}
