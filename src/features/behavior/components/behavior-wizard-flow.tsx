'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Zap } from 'lucide-react';
import { BehaviorSharedLayout } from './wizard/shared-layout';
import { Step0BehaviorType } from './wizard/step-0-behavior-type';
import { Step1Student } from './wizard/step-1-student';
import { Step1Scanner } from './wizard/step-1-scanner';
import { Step2BehaviorCategory } from './wizard/step-2-behavior-category';
import { Step3Severity } from './wizard/step-3-severity';
import { Step4Details } from './wizard/step-4-details';
import { Step5Review } from './wizard/step-5-review';

interface BehaviorWizardFlowProps {
  initialStep?: number;
  onComplete: () => void;
  onCancel: () => void;
}

export function BehaviorWizardFlow({
  initialStep = 0,
  onComplete,
  onCancel,
}: BehaviorWizardFlowProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startTime] = useState(Date.now());
  const [showSuccess, setShowSuccess] = useState(false);

  // Form state
  const [behaviorType, setBehaviorType] = useState<'positive' | 'negative' | null>(null);
  const [useScanner, setUseScanner] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [selectedBehavior, setSelectedBehavior] = useState<string | null>(null);
  const [severityLevel, setSeverityLevel] = useState<number>(1);
  const [details, setDetails] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('step', currentStep.toString());
    router.replace(`?${params.toString()}`, { scroll: false });
  }, [currentStep, router, searchParams]);

  const totalSteps = 6;
  const accentColor = behaviorType === 'positive' ? 'emerald' : behaviorType === 'negative' ? 'orange' : 'purple';

  const handleBack = () => {
    if (currentStep === 0) {
      onCancel();
    } else if (currentStep === 1 && useScanner) {
      setUseScanner(false);
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('school_id, person_id')
        .eq('id', user.id)
        .single() as { data: { school_id: string; person_id: number } | null; error: any };

      if (userError || !userData?.school_id) throw new Error('School not found');

      // Fetch real schedule context
      let period_number = 0;
      let subject = '';
      let room = '';

      if (userData.person_id) {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const currentTime = now.toTimeString().slice(0, 5);

        const { data: scheduleData } = await supabase
          .from('schedules')
          .select('period_number, subject, room')
          .eq('teacher_id', userData.person_id)
          .eq('day_of_week', dayOfWeek)
          .lte('start_time', currentTime)
          .gte('end_time', currentTime)
          .single<{ period_number: number; subject: string; room: string }>();

        if (scheduleData) {
          period_number = scheduleData.period_number;
          subject = scheduleData.subject;
          room = scheduleData.room;
        }
      }

      const severityLevelDb = severityLevel === 1 ? 'level_1' : severityLevel === 2 ? 'level_2' : 'level_3';

      const { error: insertError } = await supabase
        .from('behavior_incidents')
        .insert({
          school_id: userData.school_id,
          student_id: selectedStudentId!,
          teacher_id: userData.person_id || 0,
          type: behaviorType,
          violation_type: selectedBehavior || 'other',
          violation_category: 'classroom',
          severity_level: severityLevelDb,
          details: details || null,
          period_number,
          subject,
          room,
          parent_notified: false,
          timestamp: new Date().toISOString(),
        } as any);

      if (insertError) throw insertError;

      setShowSuccess(true);
      setTimeout(() => onComplete(), 2500);
    } catch (error) {
      console.error('Failed to submit behavior:', error);
      alert('Failed to submit. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <BehaviorSharedLayout
        currentStep={currentStep}
        totalSteps={totalSteps}
        onBack={handleBack}
        accentColor={accentColor}
      >
        {currentStep === 0 && (
          <Step0BehaviorType onSelect={(type) => { setBehaviorType(type); setCurrentStep(1); }} />
        )}

        {currentStep === 1 && behaviorType && !useScanner && (
          <Step1Student
            selectedStudentId={selectedStudentId}
            onSelectStudent={setSelectedStudentId}
            onContinue={() => setCurrentStep(2)}
            onSwitchToScanner={() => setUseScanner(true)}
          />
        )}

        {currentStep === 1 && behaviorType && useScanner && (
          <Step1Scanner
            selectedStudentId={selectedStudentId}
            onSelectStudent={setSelectedStudentId}
            onContinue={() => setCurrentStep(2)}
            onSwitchToList={() => setUseScanner(false)}
          />
        )}

        {currentStep === 2 && behaviorType && (
          <Step2BehaviorCategory
            behaviorType={behaviorType}
            selectedBehavior={selectedBehavior}
            onSelectBehavior={setSelectedBehavior}
            onContinue={() => setCurrentStep(3)}
          />
        )}

        {currentStep === 3 && behaviorType && (
          <Step3Severity
            behaviorType={behaviorType}
            selectedLevel={severityLevel}
            onSelectLevel={setSeverityLevel}
            onContinue={() => setCurrentStep(4)}
          />
        )}

        {currentStep === 4 && behaviorType && (
          <Step4Details
            details={details}
            onDetailsChange={setDetails}
            onContinue={() => setCurrentStep(5)}
            behaviorType={behaviorType}
          />
        )}

        {currentStep === 5 && behaviorType && (
          <Step5Review
            behaviorType={behaviorType}
            studentId={selectedStudentId}
            behaviorId={selectedBehavior}
            severityLevel={severityLevel}
            details={details}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            startTime={startTime}
          />
        )}
      </BehaviorSharedLayout>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-sm mx-5 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15, type: 'spring', damping: 15 }}
                className="w-20 h-20 mx-auto mb-5 rounded-full bg-emerald-500 flex items-center justify-center"
              >
                <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2.5} />
              </motion.div>

              <motion.h3
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-2xl font-extrabold text-gray-900 mb-2"
              >
                Recorded!
              </motion.h3>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="flex items-center justify-center gap-1.5 text-gray-500"
              >
                <Zap className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium">Done in {Math.floor((Date.now() - startTime) / 1000)}s</span>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
