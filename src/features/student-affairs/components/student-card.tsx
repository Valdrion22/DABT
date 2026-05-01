'use client';

import { QRCodeSVG } from 'qrcode.react';

interface StudentCardProps {
  student: {
    id: number;
    student_id_number: string;
    full_name_ar: string;
    full_name_en: string;
    grade: string;
    section: string;
    card_token: string;
  };
  school: {
    name_ar: string;
    name_en: string;
    logo_url?: string;
  };
  language: 'ar' | 'en';
  showSponsorArea?: boolean;
}

export function StudentCard({ student, school, language }: StudentCardProps) {
  const isArabic = language === 'ar';
  const studentName = isArabic ? student.full_name_ar : student.full_name_en;
  const schoolName = isArabic ? school.name_ar : school.name_en;
  const className = `${student.section} - ${student.grade}`;
  const cardTypeLabel = isArabic ? 'بطاقة طالب' : 'Student Card';
  const poweredByLabel = isArabic ? 'مدعوم من DABT' : 'Powered by DABT';
  const idLabel = isArabic ? 'الرقم' : 'ID';

  return (
    <div 
      className="relative"
      style={{ width: '85.6mm', height: '54mm' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Cutting Guides (Corner Marks) - Hidden on screen, shown in print */}
      <div className="absolute inset-0 pointer-events-none print:block hidden" style={{ margin: '-3mm' }}>
        {/* Top-Left */}
        <div className="absolute top-0 left-0 w-[5mm] h-[5mm] border-t border-l border-slate-400"></div>
        {/* Top-Right */}
        <div className="absolute top-0 right-0 w-[5mm] h-[5mm] border-t border-r border-slate-400"></div>
        {/* Bottom-Left */}
        <div className="absolute bottom-0 left-0 w-[5mm] h-[5mm] border-b border-l border-slate-400"></div>
        {/* Bottom-Right */}
        <div className="absolute bottom-0 right-0 w-[5mm] h-[5mm] border-b border-r border-slate-400"></div>
      </div>
      
      {/* Card */}
      <div className="bg-white rounded-xl overflow-hidden border-2 border-slate-900 shadow-lg h-full">
        {/* Content */}
        <div className={`h-full flex ${isArabic ? 'flex-row-reverse' : 'flex-row'} p-4 gap-4`}>
        
        {/* QR Block - Larger, No Label */}
        <div className="flex-shrink-0 flex items-center justify-center">
          <div className="w-[34mm] h-[34mm] p-2 bg-white border-2 border-black rounded-lg flex items-center justify-center">
            <QRCodeSVG
              value={student.card_token}
              size={110}
              level="H"
              includeMargin={false}
            />
          </div>
        </div>

        {/* Info Block */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          
          {/* Top: School + Card Type */}
          <div className="flex items-start gap-2 pb-2 border-b border-slate-200">
            {school.logo_url && (
              <img 
                src={school.logo_url} 
                alt="School Logo" 
                className="w-10 h-10 object-contain flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-[11px] font-bold text-slate-900 leading-tight truncate">
                {schoolName}
              </h3>
              <p className="text-[8px] font-semibold text-slate-500 uppercase tracking-wide">
                {cardTypeLabel}
              </p>
            </div>
          </div>

          {/* Middle: Student Info */}
          <div className="flex-1 flex flex-col justify-center gap-2">
            <h2 className="text-lg font-bold text-black leading-tight">
              {studentName}
            </h2>
            <div className="inline-flex items-center justify-center px-4 py-1.5 bg-black rounded self-start">
              <span className="text-sm font-bold text-white tracking-wide">
                {className}
              </span>
            </div>
            {student.student_id_number && (
              <div className="text-[10px] text-slate-700 font-medium flex items-center gap-1">
                <span className="text-slate-500 font-semibold">{idLabel}</span>
                <span className="font-bold text-slate-900 font-mono">{student.student_id_number}</span>
              </div>
            )}
          </div>

          {/* Bottom: Branding */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wide">
              {poweredByLabel}
            </span>
            <span className="text-[8px] font-bold text-slate-700">
              2025-2026
            </span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
