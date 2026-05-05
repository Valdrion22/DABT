'use client';

import { useState, useTransition } from 'react';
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
import { generateStudentCards } from '@/lib/api/server/mutations/student-affairs';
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

  const [students] = useState<StudentLite[]>(initialStudents);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [generatedCards, setGeneratedCards] = useState<CR100CardData[] | null>(null);

  // All students need cards generated (no more card_token check)
  const needsGeneration = students.length;
  const readyToPrint = 0; // Will be updated after generation

  const handlePrint = () => {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      try {
        // Generate student_cards for all students
        const res = await generateStudentCards(students.map((s) => s.id));
        
        if (!res.success) {
          setError(res.error || 'Failed to generate cards');
          return;
        }

        if (!res.cards || res.cards.length === 0) {
          setError('No cards were generated');
          return;
        }

        setSuccess(`Generated ${res.cards.length} cards successfully!`);

        // Create a map of student_id to card data
        const cardMap = new Map(
          res.cards.map((c) => [c.studentId, c.qrData])
        );

        // Prepare cards data for printing
        const cardsData: CR100CardData[] = students
          .filter((s) => cardMap.has(s.id))
          .map((s) => ({
            id: s.id,
            full_name_ar: s.full_name_ar,
            full_name_en: s.full_name_en || s.full_name_ar,
            grade: s.grade,
            section: s.section,
            student_id_number: s.student_id_number || undefined,
            card_token: cardMap.get(s.id)!, // DABT:CARD:{uuid}
            school_name_ar: school.name_ar,
            school_name_en: school.name_en,
            school_logo_url: school.logo_url || undefined,
          }));

        // Store cards for printing
        setGeneratedCards(cardsData);

        // Try to open print window automatically
        openPrintWindow(cardsData);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Print failed');
      }
    });
  };

  const openPrintWindow = async (cardsData: CR100CardData[]) => {
    try {
      // Generate print HTML
      const html = await generateCR100PrintHTML(cardsData, language);

      // Open print window
      const win = window.open('', '_blank');
      if (win) {
        win.document.open();
        win.document.write(html);
        win.document.close();
      } else {
        setError('Popup blocked. Please click "Open Print Window" button below.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to open print window');
    }
  };

  const stats = [
    {
      label: isRTL ? 'إجمالي الطلاب' : 'Total students',
      value: students.length,
      icon: Users,
      tone: 'bg-slate-50 text-slate-700 border-slate-200',
    },
    {
      label: isRTL ? 'سيتم إنشاؤها' : 'Will be generated',
      value: needsGeneration,
      icon: AlertCircle,
      tone: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      label: isRTL ? 'نظام جديد' : 'New system',
      value: 'DABT',
      icon: Sparkles,
      tone: 'bg-success-50 text-success-700 border-success-200',
    },
  ];

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 p-4 md:p-8"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/student-affairs/cards"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors"
          >
            <Back className="w-4 h-4" />
            {isRTL ? 'العودة للبطاقات' : 'Back to cards'}
          </Link>
        </div>

        <header className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-purple flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Printer className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {isRTL ? 'طباعة جميع البطاقات' : 'Print all cards'}
            </h1>
            <p className="text-slate-600 text-sm md:text-base">
              {isRTL
                ? 'أنشئ وأطبع بطاقات QR بنظام DABT الجديد لكل الطلاب الفعّالين.'
                : 'Generate and print QR cards with new DABT system for all active students.'}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-2xl bg-white border-2 p-5 shadow-sm ${s.tone}`}
            >
              <div
                className={`w-11 h-11 rounded-xl ${s.tone} flex items-center justify-center mb-3 border`}
              >
                <s.icon className="w-5 h-5" />
              </div>
              <p className="text-3xl font-bold tabular-nums">{s.value}</p>
              <p className="text-xs mt-1 font-semibold opacity-80">{s.label}</p>
            </div>
          ))}
        </section>

        <section className="rounded-3xl bg-white border-2 border-slate-200 p-8 shadow-md text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto bg-purple-100 flex items-center justify-center mb-4 border-2 border-purple-200">
            <Sparkles className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {isRTL ? 'نظام DABT الجديد' : 'New DABT System'}
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            {isRTL
              ? `سيتم إنشاء ${needsGeneration} بطاقة جديدة بنظام DABT:CARD وفتح صفحة طباعة لـ ${students.length} طالب.`
              : `Will generate ${needsGeneration} new DABT:CARD format cards and open a print sheet for ${students.length} students.`}
          </p>
          <button
            onClick={handlePrint}
            disabled={pending || students.length === 0}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-purple text-white text-sm font-bold hover:shadow-glow-purple transition-shadow disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            <Printer className="w-5 h-5" />
            {pending
              ? isRTL
                ? 'جاري التحضير...'
                : 'Preparing...'
              : isRTL
              ? 'إنشاء وطباعة البطاقات'
              : 'Generate & Print Cards'}
          </button>
          
          {error && (
            <div className="mt-4 px-4 py-3 rounded-xl bg-error-50 border-2 border-error-200">
              <p className="text-sm text-error-700 font-semibold">{error}</p>
            </div>
          )}
          
          {success && (
            <div className="mt-4 px-4 py-3 rounded-xl bg-success-50 border-2 border-success-200">
              <p className="text-sm text-success-700 font-semibold">{success}</p>
              {generatedCards && (
                <button
                  onClick={() => openPrintWindow(generatedCards)}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-success-600 text-white text-sm font-bold hover:bg-success-700 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  {isRTL ? 'فتح نافذة الطباعة' : 'Open Print Window'}
                </button>
              )}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 p-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertCircle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-purple-900 mb-1">
                {isRTL ? 'نظام جديد - DABT:CARD' : 'New System - DABT:CARD'}
              </h3>
              <p className="text-sm text-purple-700 leading-relaxed">
                {isRTL
                  ? 'هذا النظام الجديد يستخدم جدول student_cards مع معرفات UUID آمنة. كل بطاقة لها رمز QR فريد بصيغة DABT:CARD:{uuid} ويمكن إلغاؤها أو تجديدها بشكل مستقل.'
                  : 'This new system uses the student_cards table with secure UUID identifiers. Each card has a unique QR code in DABT:CARD:{uuid} format and can be revoked or reissued independently.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
