'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Printer,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Target,
  Layout,
} from 'lucide-react';
import { WizardLayout } from '@/features/shared/wizard/components/wizard-layout';
import { WizardFooter } from '@/features/shared/wizard/components/wizard-footer';
import { generateTestSheetHTML } from '@/lib/print/test-sheet-generator';
import { generateCR100PrintHTML } from '@/lib/print/cr100-card-generator';
import type { CR100CardData, FeedDirection, FaceOrientation } from '@/lib/print/types';

interface PrintWizardProps {
  students: CR100CardData[];
  schoolId: string;
  userId: string;
  language: 'ar' | 'en';
  onClose?: () => void;
  onPrintComplete?: () => void;
}

type Step = 'welcome' | 'printer-type' | 'test-print' | 'calibrate' | 'slots' | 'print';
type PrinterType = 'personal' | 'office';

const STEPS: Step[] = ['welcome', 'printer-type', 'test-print', 'calibrate', 'slots', 'print'];

export function PrintWizard({
  students,
  schoolId: _schoolId,
  userId: _userId,
  language,
  onClose,
  onPrintComplete,
}: PrintWizardProps) {
  const isRTL = language === 'ar';
  const [currentStep, setCurrentStep] = useState(0);
  const [printerType, setPrinterType] = useState<PrinterType | null>(null);
  const [testPrinted, setTestPrinted] = useState(false);
  const [redMarkerPosition, setRedMarkerPosition] = useState<'top' | 'bottom' | null>(null);
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);

  const step = STEPS[currentStep];

  const feedDirection: FeedDirection =
    redMarkerPosition === 'bottom' ? 'bottom_to_top' : 'top_to_bottom';
  const faceOrientation: FaceOrientation =
    redMarkerPosition === 'bottom' ? 'face_down' : 'face_up';

  const canProceed = () => {
    switch (step) {
      case 'printer-type':
        return printerType !== null;
      case 'test-print':
        return testPrinted;
      case 'calibrate':
        return redMarkerPosition !== null;
      case 'slots':
        return selectedSlots.length > 0;
      default:
        return true;
    }
  };

  const handleContinue = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep(currentStep + 1);
    else handleFinalPrint();
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handlePrintTest = async () => {
    setIsPrinting(true);
    try {
      const html = await generateTestSheetHTML(8, language);
      const w = window.open('', '_blank');
      if (!w) {
        alert(
          isRTL
            ? 'فشل فتح نافذة الطباعة. يرجى السماح بالنوافذ المنبثقة.'
            : 'Failed to open print window. Please allow popups.'
        );
        return;
      }
      // @ts-ignore - document.write is deprecated but most reliable for print
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 500);
      setTestPrinted(true);
    } finally {
      setIsPrinting(false);
    }
  };

  const handleFinalPrint = async () => {
    setIsPrinting(true);
    try {
      const orderedStudents = selectedSlots.map((_, i) => students[i]).filter(Boolean);
      const html = await generateCR100PrintHTML(orderedStudents, language, {
        cardsPerPage: 8,
        selectedSlots,
        feedDirection,
        faceOrientation,
        rotationDegrees: 0,
      });
      const w = window.open('', '_blank');
      if (!w) {
        alert(
          isRTL
            ? 'فشل فتح نافذة الطباعة. يرجى السماح بالنوافذ المنبثقة.'
            : 'Failed to open print window. Please allow popups.'
        );
        return;
      }
      // @ts-ignore - document.write is deprecated but most reliable for print
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 500);

      // Log print job to database
      try {
        const response = await fetch('/api/card-print-log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            school_id: _schoolId,
            student_ids: orderedStudents.map(s => s.id),
            print_type: orderedStudents.length === 1 ? 'single' : 'selected',
            language,
            cards_per_page: selectedSlots.length,
            slots_used: selectedSlots,
            printer_profile_id: null,
            feed_direction: feedDirection,
            face_orientation: faceOrientation,
            rotation_degrees: 0,
            is_test_sheet: false,
          }),
        });

        if (!response.ok) {
          console.error('Failed to log print job:', await response.text());
        }
      } catch (err) {
        console.error('Error logging print:', err);
        // Don't block print completion on logging failure
      }

      onPrintComplete?.();
      onClose?.();
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100] bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-auto"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <WizardLayout
        currentStep={currentStep}
        totalSteps={STEPS.length}
        title={isRTL ? 'معالج طباعة البطاقات' : 'Card Print Wizard'}
        subtitle={
          isRTL ? `${students.length} بطاقة جاهزة للطباعة` : `${students.length} cards ready to print`
        }
        onBack={onClose}
        accentColor="purple"
        showSparkles
      >
        <div className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1"
            >
              {step === 'welcome' && <WelcomeStep isRTL={isRTL} />}
              {step === 'printer-type' && (
                <PrinterTypeStep isRTL={isRTL} value={printerType} onChange={setPrinterType} />
              )}
              {step === 'test-print' && (
                <TestPrintStep
                  isRTL={isRTL}
                  isPrinting={isPrinting}
                  testPrinted={testPrinted}
                  onPrint={handlePrintTest}
                />
              )}
              {step === 'calibrate' && (
                <CalibrateStep
                  isRTL={isRTL}
                  value={redMarkerPosition}
                  onChange={setRedMarkerPosition}
                />
              )}
              {step === 'slots' && (
                <SlotsStep
                  isRTL={isRTL}
                  maxCount={students.length}
                  selectedSlots={selectedSlots}
                  setSelectedSlots={setSelectedSlots}
                />
              )}
              {step === 'print' && (
                <FinalStep
                  isRTL={isRTL}
                  printerType={printerType}
                  selectedSlots={selectedSlots}
                  isPrinting={isPrinting}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <WizardFooter
          onBack={currentStep > 0 ? handleBack : undefined}
          onContinue={handleContinue}
          canProceed={canProceed() && !isPrinting}
          continueText={
            step === 'print'
              ? isRTL
                ? 'طباعة البطاقات'
                : 'Print Cards'
              : isRTL
              ? 'التالي'
              : 'Continue'
          }
          backText={isRTL ? 'السابق' : 'Back'}
          accentColor="purple"
          showCount={step === 'slots'}
          count={selectedSlots.length}
          isLastStep={step === 'print'}
        />
      </WizardLayout>
    </div>
  );
}

/* ===========================================================
 * STEP 1 — Welcome
 * =========================================================== */

function WelcomeStep({ isRTL }: { isRTL: boolean }) {
  const features = [
    {
      icon: Printer,
      titleAr: 'اختر الطابعة',
      titleEn: 'Choose Printer',
      from: '#7C3AED',
      to: '#A855F7',
    },
    {
      icon: Target,
      titleAr: 'معايرة الطباعة',
      titleEn: 'Calibrate Print',
      from: '#A855F7',
      to: '#EC4899',
    },
    {
      icon: Sparkles,
      titleAr: 'طباعة مثالية',
      titleEn: 'Perfect Print',
      from: '#3B82F6',
      to: '#06B6D4',
    },
  ];

  return (
    <div className="flex flex-col items-center text-center pt-4 pb-8">
      <WelcomeIllustration />

      <motion.h2
        className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mt-6"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {isRTL ? 'مرحباً بك في معالج الطباعة' : 'Welcome to Print Wizard'}
      </motion.h2>

      <motion.p
        className="text-slate-600 dark:text-slate-400 mt-3 max-w-md text-base"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {isRTL
          ? 'سنساعدك في طباعة بطاقات CR100 بجودة عالية. يستغرق ~3 دقائق.'
          : "We'll help you print high-quality CR100 cards. Takes ~3 minutes."}
      </motion.p>

      <div className="grid grid-cols-3 gap-3 md:gap-4 mt-8 w-full max-w-2xl">
        {features.map((f, i) => (
          <motion.div
            key={f.titleEn}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.08 }}
            className="rounded-2xl p-4 md:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${f.from}, ${f.to})`,
                boxShadow: `0 8px 24px -8px ${f.from}66`,
              }}
            >
              <f.icon className="w-6 h-6 text-white" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {isRTL ? f.titleAr : f.titleEn}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function WelcomeIllustration() {
  return (
    <motion.svg
      width="220"
      height="220"
      viewBox="0 0 220 220"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 180, damping: 18 }}
      className="drop-shadow-2xl"
    >
      <defs>
        <linearGradient id="welcomeBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="55%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id="welcomeCard1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#F3E8FF" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="welcomeCard2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE9FE" />
        </linearGradient>
        <radialGradient id="welcomeGlow">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <filter id="welcomeShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* Halo */}
      <motion.circle
        cx="110"
        cy="110"
        r="100"
        fill="url(#welcomeBg)"
        opacity="0.18"
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cx="110" cy="110" r="78" fill="url(#welcomeBg)" />
      <circle cx="92" cy="92" r="40" fill="url(#welcomeGlow)" />

      {/* Back card (shadow) */}
      <g transform="translate(60 92) rotate(-12)" filter="url(#welcomeShadow)">
        <rect width="100" height="64" rx="10" fill="#000" opacity="0.25" />
      </g>

      {/* Back card */}
      <motion.g
        animate={{ rotate: [-12, -10, -12] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '110px 124px' }}
      >
        <g transform="translate(56 90) rotate(-12)">
          <rect width="100" height="64" rx="10" fill="url(#welcomeCard1)" />
          <rect x="10" y="10" width="34" height="34" rx="6" fill="#3B82F6" opacity="0.15" />
          <rect x="10" y="14" width="26" height="26" rx="4" fill="#3B82F6" />
          <rect x="50" y="14" width="40" height="4" rx="2" fill="#1E293B" />
          <rect x="50" y="22" width="32" height="3" rx="1.5" fill="#64748B" />
          <rect x="10" y="50" width="80" height="3" rx="1.5" fill="#CBD5E1" />
        </g>
      </motion.g>

      {/* Front card */}
      <motion.g
        animate={{ rotate: [8, 6, 8] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        style={{ transformOrigin: '110px 124px' }}
      >
        <g transform="translate(70 100) rotate(8)">
          <rect width="100" height="64" rx="10" fill="url(#welcomeCard2)" />
          <rect x="0" y="0" width="100" height="64" rx="10" fill="none" stroke="#FFF" strokeWidth="1.5" opacity="0.6" />
          <circle cx="22" cy="32" r="14" fill="#7C3AED" opacity="0.15" />
          <circle cx="22" cy="32" r="11" fill="#7C3AED" />
          <path d="M16 32 l4 4 l8 -10" stroke="#FFF" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="42" y="20" width="46" height="4" rx="2" fill="#1E293B" />
          <rect x="42" y="28" width="36" height="3" rx="1.5" fill="#64748B" />
          <rect x="42" y="44" width="50" height="6" rx="3" fill="#7C3AED" />
        </g>
      </motion.g>

      {/* Sparkles */}
      {[
        { x: 38, y: 56, delay: 0 },
        { x: 178, y: 70, delay: 0.4 },
        { x: 184, y: 158, delay: 0.8 },
        { x: 36, y: 162, delay: 1.2 },
      ].map((s, i) => (
        <motion.g
          key={i}
          animate={{ scale: [0, 1, 0], rotate: [0, 180] }}
          transition={{ duration: 2, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
          style={{ transformOrigin: `${s.x}px ${s.y}px` }}
        >
          <path
            d={`M${s.x} ${s.y - 8} L${s.x + 2} ${s.y - 2} L${s.x + 8} ${s.y} L${s.x + 2} ${s.y + 2} L${s.x} ${s.y + 8} L${s.x - 2} ${s.y + 2} L${s.x - 8} ${s.y} L${s.x - 2} ${s.y - 2} Z`}
            fill="#FFF"
          />
        </motion.g>
      ))}
    </motion.svg>
  );
}

/* ===========================================================
 * STEP 2 — Printer Type
 * =========================================================== */

function PrinterTypeStep({
  isRTL,
  value,
  onChange,
}: {
  isRTL: boolean;
  value: PrinterType | null;
  onChange: (v: PrinterType) => void;
}) {
  return (
    <div className="pt-2 pb-6">
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white text-center mb-2">
        {isRTL ? 'اختر نوع الطابعة' : 'Choose Printer Type'}
      </h2>
      <p className="text-slate-600 dark:text-slate-400 text-center mb-8">
        {isRTL ? 'حدد الطابعة التي ستستخدمها' : 'Select the printer you will use'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <PrinterCard
          selected={value === 'personal'}
          onClick={() => onChange('personal')}
          illustration={<PersonalPrinterSVG selected={value === 'personal'} />}
          title={isRTL ? 'طابعة شخصية' : 'Personal Printer'}
          desc={isRTL ? 'طابعة مكتب صغيرة (HP، Canon، Epson)' : 'Small office printer (HP, Canon, Epson)'}
        />
        <PrinterCard
          selected={value === 'office'}
          onClick={() => onChange('office')}
          illustration={<OfficePrinterSVG selected={value === 'office'} />}
          title={isRTL ? 'طابعة مكتب' : 'Office Printer'}
          desc={isRTL ? 'طابعة احترافية متعددة الوظائف' : 'Professional multifunction printer'}
        />
      </div>
    </div>
  );
}

function PrinterCard({
  selected,
  onClick,
  illustration,
  title,
  desc,
}: {
  selected: boolean;
  onClick: () => void;
  illustration: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`relative rounded-3xl p-6 border-2 transition-all text-start overflow-hidden
        ${selected
          ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/40 dark:to-blue-950/40 shadow-xl shadow-purple-500/20'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'}
      `}
    >
      {selected && (
        <motion.div
          layoutId="printer-check"
          className="absolute top-3 end-3 w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-white" />
        </motion.div>
      )}
      <div className="flex justify-center mb-4">{illustration}</div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white text-center">{title}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 text-center mt-1">{desc}</p>
    </motion.button>
  );
}

function PersonalPrinterSVG({ selected }: { selected: boolean }) {
  const accent = selected ? '#A855F7' : '#94A3B8';
  return (
    <svg width="140" height="120" viewBox="0 0 140 120" fill="none">
      <defs>
        <linearGradient id="ppBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="ppTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      {/* Shadow */}
      <ellipse cx="70" cy="110" rx="48" ry="4" fill="#0F172A" opacity="0.12" />
      {/* Paper output */}
      <motion.rect
        x="38"
        y="40"
        width="64"
        height="22"
        rx="2"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1"
        animate={selected ? { y: [40, 30, 40] } : {}}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <line x1="44" y1="48" x2="96" y2="48" stroke="#CBD5E1" strokeWidth="1" />
      <line x1="44" y1="54" x2="84" y2="54" stroke="#CBD5E1" strokeWidth="1" />
      {/* Top */}
      <rect x="22" y="34" width="96" height="14" rx="3" fill="url(#ppTop)" />
      {/* Body */}
      <rect x="18" y="46" width="104" height="46" rx="6" fill="url(#ppBody)" />
      {/* Display */}
      <rect x="28" y="58" width="22" height="10" rx="2" fill="#0F172A" />
      <circle cx="34" cy="63" r="1.2" fill={accent} />
      <rect x="38" y="61" width="9" height="1.5" rx="0.5" fill={accent} opacity="0.7" />
      <rect x="38" y="64.5" width="6" height="1.5" rx="0.5" fill={accent} opacity="0.5" />
      {/* Buttons */}
      <circle cx="62" cy="63" r="2.5" fill={accent} />
      <circle cx="72" cy="63" r="2.5" fill="#94A3B8" opacity="0.6" />
      <circle cx="82" cy="63" r="2.5" fill="#94A3B8" opacity="0.6" />
      {/* Tray slot */}
      <rect x="32" y="78" width="76" height="4" rx="1" fill="#0F172A" opacity="0.15" />
      {/* Brand line */}
      <rect x="92" y="60" width="20" height="2" rx="1" fill={accent} opacity="0.8" />
      {selected && (
        <motion.circle
          cx="118"
          cy="42"
          r="3"
          fill="#10B981"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </svg>
  );
}

function OfficePrinterSVG({ selected }: { selected: boolean }) {
  const accent = selected ? '#A855F7' : '#94A3B8';
  return (
    <svg width="140" height="120" viewBox="0 0 140 120" fill="none">
      <defs>
        <linearGradient id="opBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id="opScreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="114" rx="52" ry="4" fill="#0F172A" opacity="0.12" />
      {/* Top scanner */}
      <rect x="22" y="14" width="96" height="6" rx="2" fill="#475569" />
      <rect x="26" y="20" width="88" height="14" rx="2" fill="url(#opBody)" />
      {/* Touch screen */}
      <rect x="34" y="22" width="32" height="10" rx="1.5" fill="url(#opScreen)" />
      <motion.rect
        x="36"
        y="24"
        width="28"
        height="6"
        rx="0.5"
        fill={accent}
        opacity="0.5"
        animate={selected ? { opacity: [0.5, 0.9, 0.5] } : {}}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      {/* Mid section */}
      <rect x="20" y="34" width="100" height="38" rx="4" fill="url(#opBody)" />
      {/* Output tray */}
      <motion.g
        animate={selected ? { y: [0, -2, 0] } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <rect x="36" y="42" width="68" height="14" rx="1" fill="#FFFFFF" stroke="#CBD5E1" />
        <line x1="42" y1="48" x2="98" y2="48" stroke="#CBD5E1" strokeWidth="0.8" />
        <line x1="42" y1="52" x2="86" y2="52" stroke="#CBD5E1" strokeWidth="0.8" />
      </motion.g>
      {/* Bottom paper trays (multiple) */}
      <rect x="20" y="72" width="100" height="10" rx="2" fill="#64748B" />
      <rect x="24" y="74" width="92" height="2" rx="0.5" fill="#0F172A" opacity="0.4" />
      <rect x="20" y="84" width="100" height="10" rx="2" fill="#475569" />
      <rect x="24" y="86" width="92" height="2" rx="0.5" fill="#0F172A" opacity="0.5" />
      <rect x="20" y="96" width="100" height="8" rx="2" fill="#334155" />
      {/* Indicator lights */}
      <circle cx="108" cy="40" r="2" fill="#10B981" />
      <circle cx="114" cy="40" r="2" fill={accent} opacity="0.7" />
    </svg>
  );
}

/* ===========================================================
 * STEP 3 — Test Print
 * =========================================================== */

function TestPrintStep({
  isRTL,
  isPrinting,
  testPrinted,
  onPrint,
}: {
  isRTL: boolean;
  isPrinting: boolean;
  testPrinted: boolean;
  onPrint: () => void;
}) {
  return (
    <div className="pt-2 pb-6">
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white text-center mb-2">
        {isRTL ? 'طباعة اختبار' : 'Test Print'}
      </h2>
      <p className="text-slate-600 dark:text-slate-400 text-center mb-6">
        {isRTL ? 'اطبع ورقة اختبار لمعايرة الاتجاه' : 'Print a test sheet to calibrate direction'}
      </p>

      <div className="max-w-md mx-auto space-y-4 mb-6">
        {/* Instruction 1: Insert paper */}
        <div className="rounded-2xl border-2 border-purple-200 dark:border-purple-900/40 bg-purple-50 dark:bg-purple-950/30 p-4 flex gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold flex-shrink-0">
            1
          </div>
          <div>
            <p className="text-sm font-semibold text-purple-900 dark:text-purple-200">
              {isRTL ? 'أدخل الورقة في الطابعة' : 'Insert paper into printer'}
            </p>
            <p className="text-xs text-purple-800 dark:text-purple-300 mt-1">
              {isRTL
                ? 'ضع الورقة البيضاء في درج الطابعة كالمعتاد'
                : 'Place blank white paper in printer tray as usual'}
            </p>
          </div>
        </div>

        {/* Instruction 2: Print */}
        <div className="rounded-2xl border-2 border-blue-200 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-950/30 p-4 flex gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">
            2
          </div>
          <div>
            <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">
              {isRTL ? 'اضغط طباعة' : 'Click print below'}
            </p>
            <p className="text-xs text-blue-800 dark:text-blue-300 mt-1">
              {isRTL
                ? 'ستطبع ورقة بيضاء مع مربع أحمر فقط'
                : 'Will print blank sheet with red square only'}
            </p>
          </div>
        </div>

        {/* Instruction 3: Check position */}
        <div className="rounded-2xl border-2 border-amber-200 dark:border-amber-900/40 bg-amber-50 dark:bg-amber-950/30 p-4 flex gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold flex-shrink-0">
            3
          </div>
          <div>
            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              {isRTL ? 'تحقق من موقع المربع الأحمر' : 'Check red square position'}
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
              {isRTL
                ? 'في الخطوة التالية، حدد أين ظهر المربع الأحمر'
                : 'In next step, select where the red square appeared'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center mb-6">
        <TestPrintIllustration printing={isPrinting} done={testPrinted} />
      </div>

      <div className="flex justify-center">
        <motion.button
          onClick={onPrint}
          disabled={isPrinting}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="relative inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold shadow-lg shadow-purple-500/40 disabled:opacity-60 overflow-hidden"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
          {isPrinting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {isRTL ? 'جاري الطباعة...' : 'Printing...'}
            </>
          ) : testPrinted ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              {isRTL ? 'إعادة طباعة' : 'Reprint Test'}
            </>
          ) : (
            <>
              <Printer className="w-5 h-5" />
              {isRTL ? 'طباعة ورقة الاختبار' : 'Print Test Sheet'}
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}

function TestPrintIllustration({ printing, done }: { printing: boolean; done: boolean }) {
  return (
    <svg width="280" height="280" viewBox="0 0 280 280" fill="none">
      <defs>
        <linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <radialGradient id="redGlow">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#CBD5E1" strokeWidth="0.5" opacity="0.4" />
        </pattern>
      </defs>

      {/* Soft halo */}
      <circle cx="140" cy="140" r="130" fill="#A855F7" opacity="0.05" />

      {/* Paper */}
      <motion.g
        animate={printing ? { y: [0, -8, 0] } : {}}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Shadow */}
        <rect x="64" y="46" width="156" height="208" rx="6" fill="#0F172A" opacity="0.12" />
        {/* Paper */}
        <rect x="60" y="40" width="156" height="208" rx="6" fill="url(#paperGrad)" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Grid */}
        <rect x="60" y="40" width="156" height="208" rx="6" fill="url(#grid)" />

        {/* Red marker glow */}
        <motion.circle
          cx="138"
          cy="84"
          r="40"
          fill="url(#redGlow)"
          animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        {/* Red marker */}
        <circle cx="138" cy="84" r="22" fill="#EF4444" />
        <circle cx="132" cy="78" r="6" fill="#FFFFFF" opacity="0.4" />

        {/* Marker label */}
        <text
          x="138"
          y="124"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="#EF4444"
          letterSpacing="1.5"
        >
          RED MARKER
        </text>

        {/* Title */}
        <text
          x="138"
          y="172"
          textAnchor="middle"
          fontSize="20"
          fontWeight="900"
          fill="#0F172A"
          letterSpacing="1"
        >
          TEST PRINT
        </text>
        <text x="138" y="190" textAnchor="middle" fontSize="9" fill="#64748B">
          Check orientation
        </text>

        {/* Lines for tear */}
        <line x1="80" y1="220" x2="196" y2="220" stroke="#94A3B8" strokeWidth="0.8" strokeDasharray="3 3" />
        <line x1="80" y1="232" x2="160" y2="232" stroke="#94A3B8" strokeWidth="0.8" strokeDasharray="3 3" />
      </motion.g>

      {/* Ink drops */}
      {printing && (
        <>
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={120 + i * 18}
              cy={30}
              r={2.5}
              fill="#A855F7"
              animate={{ y: [0, 220], opacity: [1, 0] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </>
      )}

      {/* Success badge */}
      {done && !printing && (
        <motion.g
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <circle cx="220" cy="220" r="22" fill="#10B981" />
          <path
            d="M210 220 l7 7 l13 -14"
            stroke="#FFF"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      )}
    </svg>
  );
}

/* ===========================================================
 * STEP 4 — Calibrate
 * =========================================================== */

function CalibrateStep({
  isRTL,
  value,
  onChange,
}: {
  isRTL: boolean;
  value: 'top' | 'bottom' | null;
  onChange: (v: 'top' | 'bottom') => void;
}) {
  return (
    <div className="pt-2 pb-6">
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white text-center mb-2">
        {isRTL ? 'معايرة الطباعة' : 'Calibrate Print'}
      </h2>
      <p className="text-slate-600 dark:text-slate-400 text-center mb-8 max-w-md mx-auto">
        {isRTL
          ? 'أين ظهرت العلامة الحمراء على الورقة المطبوعة؟'
          : 'Where did the red marker appear on the printed sheet?'}
      </p>

      <div className="grid grid-cols-2 gap-3 md:gap-5 max-w-2xl mx-auto">
        <CalibrateCard
          selected={value === 'top'}
          onClick={() => onChange('top')}
          markerAtTop
          label={isRTL ? 'في الأعلى' : 'At the Top'}
        />
        <CalibrateCard
          selected={value === 'bottom'}
          onClick={() => onChange('bottom')}
          markerAtTop={false}
          label={isRTL ? 'في الأسفل' : 'At the Bottom'}
        />
      </div>
    </div>
  );
}

function CalibrateCard({
  selected,
  onClick,
  markerAtTop,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  markerAtTop: boolean;
  label: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      className={`relative rounded-3xl p-5 border-2 transition-all overflow-hidden
        ${selected
          ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 shadow-xl shadow-emerald-500/20'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'}
      `}
    >
      {selected && (
        <div className="absolute top-3 end-3 w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center shadow-lg z-10">
          <CheckCircle2 className="w-4 h-4 text-white" />
        </div>
      )}
      <div className="flex justify-center mb-3">
        <CalibratePaperSVG markerAtTop={markerAtTop} active={selected} />
      </div>
      <p className={`text-base font-bold text-center ${selected ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
        {label}
      </p>
    </motion.button>
  );
}

function CalibratePaperSVG({ markerAtTop, active }: { markerAtTop: boolean; active: boolean }) {
  const markerY = markerAtTop ? 36 : 224;
  return (
    <svg width="160" height="220" viewBox="0 0 160 220" fill="none">
      <defs>
        <linearGradient id={`calPaper-${markerAtTop ? 't' : 'b'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
      </defs>
      {/* Shadow */}
      <rect x="14" y="14" width="132" height="194" rx="6" fill="#0F172A" opacity="0.12" />
      {/* Paper */}
      <rect
        x="10"
        y="10"
        width="132"
        height="194"
        rx="6"
        fill={`url(#calPaper-${markerAtTop ? 't' : 'b'})`}
        stroke={active ? '#10B981' : '#E2E8F0'}
        strokeWidth={active ? 2 : 1.2}
      />
      {/* Marker */}
      <motion.g
        animate={active ? { scale: [1, 1.1, 1] } : {}}
        transition={{ duration: 1.6, repeat: Infinity }}
        style={{ transformOrigin: `76px ${markerY}px` }}
      >
        <circle cx="76" cy={markerY} r="20" fill="#EF4444" opacity="0.18" />
        <circle cx="76" cy={markerY} r="14" fill="#EF4444" />
        <circle cx="72" cy={markerY - 4} r="3" fill="#FFFFFF" opacity="0.5" />
      </motion.g>
      {/* Center text */}
      <text
        x="76"
        y="116"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#0F172A"
        letterSpacing="0.8"
      >
        TEST PRINT
      </text>
      {/* Direction arrow */}
      <g opacity={active ? 1 : 0.35} transform={`translate(76 ${markerAtTop ? 70 : 158})`}>
        <path
          d={markerAtTop ? 'M0 0 v34 M-6 28 l6 6 l6 -6' : 'M0 0 v-34 M-6 -28 l6 -6 l6 6'}
          stroke={active ? '#10B981' : '#94A3B8'}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {/* Faux text lines */}
      <line x1="32" y1="140" x2="120" y2="140" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="32" y1="150" x2="100" y2="150" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}

/* ===========================================================
 * STEP 5 — Slot Selection
 * =========================================================== */

function SlotsStep({
  isRTL,
  maxCount,
  selectedSlots,
  setSelectedSlots,
}: {
  isRTL: boolean;
  maxCount: number;
  selectedSlots: number[];
  setSelectedSlots: (s: number[]) => void;
}) {
  const toggleSlot = (n: number) => {
    if (selectedSlots.includes(n)) {
      setSelectedSlots(selectedSlots.filter((s) => s !== n));
    } else if (selectedSlots.length < maxCount) {
      setSelectedSlots([...selectedSlots, n]);
    }
  };

  return (
    <div className="pt-2 pb-6">
      <div className="flex items-center justify-center gap-2 mb-2">
        <Layout className="w-6 h-6 text-purple-600" />
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white text-center">
          {isRTL ? 'حدد مواقع البطاقات' : 'Select Card Positions'}
        </h2>
      </div>
      <p className="text-slate-600 dark:text-slate-400 text-center mb-6">
        {isRTL
          ? `حدد ${maxCount} موقع على الورقة (8 متاحة)`
          : `Select ${maxCount} position(s) on the sheet (8 available)`}
      </p>

      {/* Counter pill */}
      <div className="flex justify-center mb-6">
        <motion.div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/30"
          animate={{ scale: selectedSlots.length > 0 ? [1, 1.04, 1] : 1 }}
          transition={{ duration: 0.4 }}
        >
          <span className="text-sm font-bold tabular-nums">
            {isRTL ? `محدد ${selectedSlots.length} من ${maxCount}` : `Selected ${selectedSlots.length} of ${maxCount}`}
          </span>
        </motion.div>
      </div>

      {/* A4 paper container */}
      <div className="max-w-md mx-auto rounded-3xl bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 p-5 shadow-inner">
        <div className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 p-4 shadow-md">
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => {
              const selected = selectedSlots.includes(n);
              const idx = selectedSlots.indexOf(n);
              const disabled = !selected && selectedSlots.length >= maxCount;
              return (
                <SlotButton
                  key={n}
                  number={n}
                  order={idx + 1}
                  selected={selected}
                  disabled={disabled}
                  onClick={() => toggleSlot(n)}
                />
              );
            })}
          </div>
        </div>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-3 font-mono">A4 · 8 slots</p>
      </div>
    </div>
  );
}

function SlotButton({
  number,
  order,
  selected,
  disabled,
  onClick,
}: {
  number: number;
  order: number;
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.04 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      className={`relative aspect-[2/3] rounded-xl border-2 transition-all flex items-center justify-center overflow-hidden
        ${selected
          ? 'border-purple-600 bg-gradient-to-br from-purple-500 to-blue-600 shadow-lg shadow-purple-500/40'
          : disabled
          ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 opacity-40 cursor-not-allowed'
          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-purple-400'}
      `}
    >
      {selected ? (
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="flex flex-col items-center gap-1 text-white"
        >
          <CheckCircle2 className="w-7 h-7" strokeWidth={2.5} />
          <span className="text-xs font-bold">{order}</span>
        </motion.div>
      ) : (
        <span className={`text-2xl font-bold ${disabled ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'}`}>
          {number}
        </span>
      )}
      {/* Card-like decorative line */}
      {!selected && (
        <div className="absolute bottom-2 left-2 right-2 h-0.5 bg-slate-200 dark:bg-slate-700 rounded-full" />
      )}
    </motion.button>
  );
}

/* ===========================================================
 * STEP 6 — Final / Print
 * =========================================================== */

function FinalStep({
  isRTL,
  printerType,
  selectedSlots,
  isPrinting,
}: {
  isRTL: boolean;
  printerType: PrinterType | null;
  selectedSlots: number[];
  isPrinting: boolean;
}) {
  return (
    <div className="pt-2 pb-6 flex flex-col items-center text-center">
      <FinalIllustration printing={isPrinting} />

      <motion.h2
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mt-4"
      >
        {isRTL ? 'جاهز للطباعة!' : 'Ready to Print!'}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-slate-600 dark:text-slate-400 mt-2 max-w-md"
      >
        {isRTL
          ? 'تم ضبط جميع الإعدادات. اضغط طباعة لبدء طباعة بطاقاتك.'
          : 'All settings configured. Click print to start printing your cards.'}
      </motion.p>

      {/* Settings summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-6 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-5 text-start"
      >
        <SummaryRow
          label={isRTL ? 'نوع الطابعة' : 'Printer Type'}
          value={
            printerType === 'office'
              ? isRTL ? 'مكتب' : 'Office'
              : isRTL ? 'شخصية' : 'Personal'
          }
        />
        <SummaryRow
          label={isRTL ? 'عدد البطاقات' : 'Cards'}
          value={String(selectedSlots.length)}
        />
        <SummaryRow
          label={isRTL ? 'المواقع' : 'Slots'}
          value={selectedSlots.join(', ')}
          last
        />
      </motion.div>
    </div>
  );
}

function SummaryRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between py-2 ${last ? '' : 'border-b border-slate-200 dark:border-slate-800'}`}
    >
      <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>
      <span className="text-sm font-bold text-slate-900 dark:text-white">{value}</span>
    </div>
  );
}

function FinalIllustration({ printing }: { printing: boolean }) {
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" fill="none">
      <defs>
        <linearGradient id="finalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <radialGradient id="finalGlow">
          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
        </radialGradient>
      </defs>

      <motion.circle
        cx="90"
        cy="90"
        r="80"
        fill="url(#finalGlow)"
        animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />

      <motion.circle
        cx="90"
        cy="90"
        r="60"
        fill="url(#finalGrad)"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 16 }}
      />

      {/* Inner ring */}
      <circle cx="90" cy="90" r="60" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.3" />

      {/* Check */}
      <motion.path
        d="M70 90 l14 14 l28 -32"
        stroke="#FFFFFF"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
      />

      {/* Confetti */}
      {[
        { x: 20, y: 30, c: '#FBBF24', d: 0 },
        { x: 160, y: 40, c: '#EC4899', d: 0.2 },
        { x: 30, y: 150, c: '#3B82F6', d: 0.4 },
        { x: 158, y: 148, c: '#A855F7', d: 0.6 },
        { x: 92, y: 16, c: '#10B981', d: 0.8 },
      ].map((p, i) => (
        <motion.rect
          key={i}
          x={p.x}
          y={p.y}
          width="6"
          height="6"
          rx="1.5"
          fill={p.c}
          initial={{ scale: 0, rotate: 0 }}
          animate={{
            scale: [0, 1.2, 1],
            rotate: [0, 360],
            y: [p.y, p.y - 8, p.y],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: p.d,
            ease: 'easeInOut',
          }}
        />
      ))}

      {printing && (
        <motion.circle
          cx="90"
          cy="90"
          r="72"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeDasharray="6 4"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '90px 90px' }}
        />
      )}
    </svg>
  );
}
