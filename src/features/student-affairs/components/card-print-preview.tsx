'use client';

import { StudentCard } from './student-card';
import { Button } from '@/components/ui/button';
import { Printer, X } from 'lucide-react';
import { useState } from 'react';

interface CardPrintPreviewProps {
  students: Array<{
    id: number;
    student_id_number: string;
    full_name_ar: string;
    full_name_en: string;
    grade: string;
    section: string;
    card_token: string;
  }>;
  school: {
    name_ar: string;
    name_en: string;
    logo_url?: string;
  };
  language: 'ar' | 'en';
  onClose: () => void;
  onPrint: () => Promise<void>;
}

export function CardPrintPreview({
  students,
  school,
  language,
  onClose,
  onPrint,
}: CardPrintPreviewProps) {
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      await onPrint();
      // Trigger browser print dialog
      window.print();
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col print:max-w-none print:max-h-none print:shadow-none print:rounded-none">
        {/* Header - hidden when printing */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between print:hidden">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {language === 'ar' ? 'معاينة الطباعة' : 'Print Preview'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {language === 'ar' 
                ? `${students.length} بطاقة جاهزة للطباعة`
                : `${students.length} card${students.length > 1 ? 's' : ''} ready to print`
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handlePrint}
              disabled={isPrinting}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Printer className="w-4 h-4 mr-2" />
              {isPrinting 
                ? (language === 'ar' ? 'جاري الطباعة...' : 'Printing...')
                : (language === 'ar' ? 'طباعة' : 'Print')
              }
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
            >
              <X className="w-4 h-4 mr-2" />
              {language === 'ar' ? 'إغلاق' : 'Close'}
            </Button>
          </div>
        </div>

        {/* Cards grid */}
        <div className="flex-1 overflow-auto p-6 print:p-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4">
            {students.map((student) => (
              <div key={student.id} className="flex justify-center print:break-inside-avoid">
                <StudentCard
                  student={student}
                  school={school}
                  language={language}
                  showSponsorArea={true}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          @page {
            size: A4;
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}
