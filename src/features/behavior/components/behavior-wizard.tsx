'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  QrCode,
  Users, 
  Clock,
  MapPin,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Zap
} from 'lucide-react';
import type {
  BehaviorFormData,
  BehaviorFormContext, 
  StudentBehaviorSummary
} from '@/lib/types/behavior';
import {
  VIOLATION_OPTIONS,
  SEVERITY_LEVELS
} from '@/lib/types/behavior';
import { apiService } from '@/lib/services/api.service';

// ─── TYPES ───────────────────────────────────────────────────────────────────

type WizardStep = 'student' | 'violation' | 'severity' | 'context' | 'review';

interface BehaviorWizardProps {
  studentId?: number;
  classId?: number;
  mode?: 'classroom' | 'assembly' | 'general';
  context?: Partial<BehaviorFormContext>;
  onSubmit: (data: BehaviorFormData & BehaviorFormContext) => Promise<void>;
  onCancel: () => void;
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function BehaviorWizard({
  studentId: initialStudentId,
  classId,
  mode = 'classroom',
  context: initialContext,
  onSubmit,
  onCancel
}: BehaviorWizardProps) {
  // ── State ──────────────────────────────────────────────────────────────────
  
  const [currentStep, setCurrentStep] = useState<WizardStep>(
    initialStudentId ? 'violation' : 'student'
  );
  const [startTime] = useState(Date.now());
  const [formData, setFormData] = useState<BehaviorFormData>({
    student_id: initialStudentId,
    severity_level: 1
  });
  const [context, _setContext] = useState<BehaviorFormContext>({
    timestamp: Date.now(),
    period_number: 2,
    subject: 'اللغة العربية',
    class_name: 'الصف ١٠-٧',
    room: 'Room 207',
    ...initialContext
  });
  const [studentHistory, setStudentHistory] = useState<StudentBehaviorSummary | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const steps: WizardStep[] = initialStudentId
    ? ['violation', 'severity', 'context', 'review']
    : ['student', 'violation', 'severity', 'context', 'review'];

  const currentStepIndex = steps.indexOf(currentStep);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const stepLabels: Record<WizardStep, string> = {
    student: 'Student',
    violation: 'Violation',
    severity: 'Severity',
    context: 'Context',
    review: 'Review'
  };

  // ── Effects ────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (formData.student_id) {
      loadStudentHistory(formData.student_id);
    }
  }, [formData.student_id]);

  // ── Handlers ───────────────────────────────────────────────────────────────

  async function loadStudentHistory(studentId: number) {
    try {
      const [student, incidents] = await Promise.all([
        apiService.getStudentById(studentId),
        apiService.getBehaviorIncidents(studentId),
      ]);

      const now = Date.now();
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

      const mappedIncidents: any[] = incidents.map((i) => {
        const ts = Date.parse(i.timestamp);
        const severity =
          i.severity_level === 'level_3' ? 3 : i.severity_level === 'level_2' ? 2 : 1;
        return {
          id: i.id,
          school_id: i.school_id,
          student_id: i.student_id,
          student_name_ar: student?.full_name_ar || 'Unknown',
          student_name_en: student?.full_name_en || undefined,
          teacher_id: i.teacher_id,
          teacher_name_ar: '',
          teacher_name_en: undefined,
          violation_type: i.violation_type as any,
          violation_category: i.violation_category as any,
          custom_violation: i.custom_violation || undefined,
          details: i.details || undefined,
          period_number: i.period_number ?? undefined,
          subject: i.subject || undefined,
          class_id: i.class_id ?? undefined,
          class_name: undefined,
          room: i.room || undefined,
          timestamp: Number.isFinite(ts) ? ts : now,
          severity_level: severity as 1 | 2 | 3,
          timer_expired: false,
          parent_notified: i.parent_notified,
          created_at: now,
          updated_at: now
        };
      });

      const incidentTimestamps = mappedIncidents.map((i) => i.timestamp).sort((a, b) => b - a);
      const lastIncident = incidentTimestamps[0];

      const levelCounts = mappedIncidents.reduce(
        (acc, i) => {
          if (i.severity_level === 1) acc.l1 += 1;
          else if (i.severity_level === 2) acc.l2 += 1;
          else acc.l3 += 1;
          return acc;
        },
        { l1: 0, l2: 0, l3: 0 }
      );

      const incidentsThisWeek = mappedIncidents.filter((i) => i.timestamp >= weekAgo).length;
      const incidentsThisMonth = mappedIncidents.filter((i) => i.timestamp >= monthAgo).length;

      const summary: StudentBehaviorSummary = {
        student_id: studentId,
        student_name_ar: student?.full_name_ar || 'Unknown',
        student_name_en: student?.full_name_en || undefined,
        class_name: undefined,
        total_incidents: mappedIncidents.length,
        incidents_this_month: incidentsThisMonth,
        incidents_this_week: incidentsThisWeek,
        last_incident_date: lastIncident,
        level_1_count: levelCounts.l1,
        level_2_count: levelCounts.l2,
        level_3_count: levelCounts.l3,
        recent_incidents: mappedIncidents.slice(0, 5),
        active_patterns: [],
        has_active_timer: false,
        requires_attention: levelCounts.l3 > 0 || incidentsThisWeek >= 3
      };

      setStudentHistory(summary);
    } catch (error) {
      console.error('Failed to load student history:', error);
    }
  }

  function goToNextStep() {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex]);
    }
  }

  function goToPreviousStep() {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex]);
    }
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        ...context
      } as BehaviorFormData & BehaviorFormContext);
      
      setShowConfetti(true);
      setTimeout(() => {
        onCancel();
      }, 2000);
    } catch (error) {
      console.error('Failed to submit:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const filteredViolations = mode === 'classroom'
    ? VIOLATION_OPTIONS.filter(v => v.category === 'classroom' || v.category === 'general')
    : mode === 'assembly'
    ? VIOLATION_OPTIONS.filter(v => v.category === 'assembly' || v.category === 'general')
    : VIOLATION_OPTIONS;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-50 bg-[#F5F5F7] overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-200">
        <motion.div
          className="h-full bg-gradient-to-r from-[#FF6B2B] via-[#FF8F5C] to-[#FFB38D]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>

      {/* Step Indicator */}
      <div className="absolute top-6 left-0 right-0 flex items-center justify-center gap-2 z-10">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                index <= currentStepIndex
                  ? 'w-8 bg-[#FF6B2B]'
                  : 'w-2 bg-slate-300'
              }`}
            />
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                index === currentStepIndex ? 'text-[#FF6B2B]' : 'text-slate-400'
              }`}
            >
              {stepLabels[step]}
            </span>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="h-full pt-20 pb-24 px-4 overflow-y-auto scrollbar-hide">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {currentStep === 'student' && (
              <StudentStep
                key="student"
                formData={formData}
                setFormData={setFormData}
                onNext={goToNextStep}
                onCancel={onCancel}
              />
            )}
            
            {currentStep === 'violation' && (
              <ViolationStep
                key="violation"
                formData={formData}
                setFormData={setFormData}
                violations={filteredViolations}
                onNext={goToNextStep}
                onBack={goToPreviousStep}
              />
            )}
            
            {currentStep === 'severity' && (
              <SeverityStep
                key="severity"
                formData={formData}
                setFormData={setFormData}
                onNext={goToNextStep}
                onBack={goToPreviousStep}
              />
            )}
            
            {currentStep === 'context' && (
              <ContextStep
                key="context"
                formData={formData}
                setFormData={setFormData}
                context={context}
                onNext={goToNextStep}
                onBack={goToPreviousStep}
              />
            )}
            
            {currentStep === 'review' && (
              <ReviewStep
                key="review"
                formData={formData}
                context={context}
                studentHistory={studentHistory}
                startTime={startTime}
                isSubmitting={isSubmitting}
                onSubmit={handleSubmit}
                onBack={goToPreviousStep}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-[20px] bg-white shadow-2xl"
              >
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                <div className="text-left">
                  <p className="text-lg font-bold text-slate-900">Logged Successfully!</p>
                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                    <span>Completed in {Math.floor((Date.now() - startTime) / 1000)}s</span>
                    <Zap className="w-4 h-4 text-amber-500" />
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── STEP COMPONENTS ─────────────────────────────────────────────────────────

function StudentStep({
  formData,
  setFormData,
  onNext,
  onCancel
}: {
  formData: BehaviorFormData;
  setFormData: React.Dispatch<React.SetStateAction<BehaviorFormData>>;
  onNext: () => void;
  onCancel: () => void;
}) {
  const [showScanner, setShowScanner] = useState(false);

  const students = [
    { id: 1, name_ar: 'أحمد بن سالم الحارثي', name_en: 'Ahmed Al-Harthi', class: 'الصف ١٠-٧' },
    { id: 2, name_ar: 'منى خالد الزهراني', name_en: 'Mona Al-Zahrani', class: 'الصف ١٠-٧' },
    { id: 3, name_ar: 'يوسف سعد القحطاني', name_en: 'Yousef Al-Qahtani', class: 'الصف ١٠-٧' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Who?</h2>
        <p className="text-slate-600">Select the student or scan their card</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Scan Card Option */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowScanner(true)}
          className="p-8 rounded-[24px] bg-gradient-to-br from-[#FF6B2B] to-[#FF8F5C] text-white shadow-lg"
        >
          <QrCode className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg font-bold">Scan Card</p>
          <p className="text-sm opacity-90 mt-1">Quick & Easy</p>
        </motion.button>

        {/* Student List Option */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {}}
          className="p-8 rounded-[24px] bg-white border-2 border-slate-200 shadow-lg"
        >
          <Users className="w-12 h-12 mx-auto mb-4 text-slate-700" />
          <p className="text-lg font-bold text-slate-900">Student List</p>
          <p className="text-sm text-slate-600 mt-1">Browse manually</p>
        </motion.button>
      </div>

      {/* Recent Students */}
      <div className="mt-8">
        <p className="text-sm font-semibold text-slate-500 mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Quick Pick - Recent Students
        </p>
        <div className="space-y-2">
          {students.map((student) => (
            <motion.button
              key={student.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                setFormData(prev => ({ ...prev, student_id: student.id }));
                onNext();
              }}
              className="w-full p-4 rounded-[18px] bg-white border border-slate-200 text-left hover:border-[#FF6B2B] hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center text-purple-700 font-bold">
                  {student.name_ar.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900" dir="rtl">{student.name_ar}</p>
                  <p className="text-sm text-slate-500">{student.class}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <button
        onClick={onCancel}
        className="w-full h-14 rounded-[18px] border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all"
      >
        Cancel
      </button>
    </motion.div>
  );
}

function ViolationStep({
  formData,
  setFormData,
  violations,
  onNext,
  onBack
}: {
  formData: BehaviorFormData;
  setFormData: React.Dispatch<React.SetStateAction<BehaviorFormData>>;
  violations: typeof VIOLATION_OPTIONS;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">What happened?</h2>
        <p className="text-slate-600">Select the type of violation</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {violations.map((violation) => (
          <motion.button
            key={violation.type}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setFormData(prev => ({ ...prev, violation_type: violation.type }));
              setTimeout(onNext, 150);
            }}
            className={`p-6 rounded-[20px] text-center transition-all ${
              formData.violation_type === violation.type
                ? 'bg-[#FF6B2B] text-white shadow-lg scale-105'
                : 'bg-white border-2 border-slate-200 hover:border-[#FF6B2B]'
            }`}
          >
            <div className="text-4xl mb-3">{violation.emoji}</div>
            <p className="font-bold text-sm" dir="rtl">{violation.label_ar}</p>
            {violation.frequency && (
              <div className="flex items-center justify-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
                <Zap className="w-3 h-3 text-amber-500" />
                <span>Common</span>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      <button
        onClick={onBack}
        className="w-full h-14 rounded-[18px] border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>
    </motion.div>
  );
}

function SeverityStep({
  formData,
  setFormData,
  onNext,
  onBack
}: {
  formData: BehaviorFormData;
  setFormData: React.Dispatch<React.SetStateAction<BehaviorFormData>>;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">How serious?</h2>
        <p className="text-slate-600">Choose the severity level</p>
      </div>

      <div className="space-y-4">
        {SEVERITY_LEVELS.map((level) => (
          <motion.button
            key={level.level}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: level.level === 3 ? 0.96 : 0.98 }}
            onClick={() => {
              setFormData(prev => ({ ...prev, severity_level: level.level }));
              setTimeout(onNext, 150);
            }}
            className={`w-full p-6 rounded-[24px] text-left transition-all ${
              formData.severity_level === level.level
                ? 'scale-105 shadow-2xl'
                : 'shadow-lg hover:shadow-xl'
            }`}
            style={{
              background: formData.severity_level === level.level
                ? `linear-gradient(135deg, ${level.color}20, ${level.color}10)`
                : 'white',
              borderWidth: '2px',
              borderColor: formData.severity_level === level.level ? level.color : '#E2E8F0'
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-16 h-16 rounded-[16px] flex items-center justify-center text-2xl font-bold flex-shrink-0"
                style={{ backgroundColor: `${level.color}20`, color: level.color }}
              >
                {level.level}
              </div>
              <div className="flex-1">
                <p className="text-xl font-bold text-slate-900 mb-1" dir="rtl">
                  {level.label_ar}
                </p>
                <p className="text-sm text-slate-600" dir="rtl">
                  {level.description_ar}
                </p>
                <div className="flex gap-1 mt-3">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="h-2 w-8 rounded-full"
                      style={{
                        backgroundColor: i < level.level ? level.color : '#E2E8F0'
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <button
        onClick={onBack}
        className="w-full h-14 rounded-[18px] border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>
    </motion.div>
  );
}

function ContextStep({
  formData,
  setFormData,
  context,
  onNext,
  onBack
}: {
  formData: BehaviorFormData;
  setFormData: React.Dispatch<React.SetStateAction<BehaviorFormData>>;
  context: BehaviorFormContext;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Context</h2>
        <p className="text-slate-600">Auto-detected information</p>
      </div>

      <div className="p-6 rounded-[24px] bg-white shadow-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <span className="text-sm font-semibold text-emerald-600">✓ Auto-detected</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Period</p>
              <p className="font-semibold text-slate-900">{context.period_number}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Subject</p>
              <p className="font-semibold text-slate-900" dir="rtl">{context.subject}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Class</p>
              <p className="font-semibold text-slate-900" dir="rtl">{context.class_name}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Room</p>
              <p className="font-semibold text-slate-900">{context.room}</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Add Note (optional)
        </label>
        <textarea
          value={formData.details || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, details: e.target.value }))}
          placeholder="أضف تفاصيل إضافية..."
          dir="rtl"
          rows={4}
          className="w-full px-4 py-3 rounded-[18px] border-2 border-slate-200 focus:border-[#FF6B2B] focus:outline-none transition-all resize-none"
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 h-14 rounded-[18px] border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all"
        >
          Back
        </button>
        <button
          onClick={onNext}
          className="flex-1 h-14 rounded-[18px] bg-gradient-to-r from-[#FF6B2B] to-[#FF8F5C] text-white font-semibold hover:shadow-lg transition-all"
        >
          Continue
        </button>
      </div>
    </motion.div>
  );
}

function ReviewStep({
  formData,
  context,
  studentHistory,
  startTime,
  isSubmitting,
  onSubmit,
  onBack
}: {
  formData: BehaviorFormData;
  context: BehaviorFormContext;
  studentHistory: StudentBehaviorSummary | null;
  startTime: number;
  isSubmitting: boolean;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const violation = VIOLATION_OPTIONS.find(v => v.type === formData.violation_type);
  const severity = SEVERITY_LEVELS.find(s => s.level === formData.severity_level);

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Review & Submit</h2>
        <p className="text-slate-600">Check everything looks good</p>
      </div>

      <div className="p-6 rounded-[24px] bg-white shadow-lg border border-slate-200 space-y-4">
        {studentHistory && (
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center text-purple-700 font-bold">
              {studentHistory.student_name_ar.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-slate-900" dir="rtl">{studentHistory.student_name_ar}</p>
              <p className="text-sm text-slate-500">{studentHistory.class_name}</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Violation</span>
            <span className="font-semibold text-slate-900" dir="rtl">{violation?.label_ar}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Severity</span>
            <span
              className="px-3 py-1 rounded-full text-sm font-bold"
              style={{
                backgroundColor: `${severity?.color}20`,
                color: severity?.color
              }}
            >
              Level {severity?.level}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Period</span>
            <span className="font-semibold text-slate-900">{context.period_number}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Room</span>
            <span className="font-semibold text-slate-900">{context.room}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 h-14 rounded-[18px] border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all disabled:opacity-50"
        >
          Back
        </button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onSubmit}
          disabled={isSubmitting}
          className="flex-1 h-14 rounded-[18px] bg-gradient-to-r from-[#FF6B2B] to-[#FF8F5C] text-white font-semibold hover:shadow-lg transition-all disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </motion.button>
      </div>
    </motion.div>
  );
}
