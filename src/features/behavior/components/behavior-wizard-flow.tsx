'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Zap } from 'lucide-react';
import { SharedLayout } from '@/features/exits/components/wizard/shared-layout';
// Use dynamic imports to avoid module resolution issues
import dynamic from 'next/dynamic';

const Step0BehaviorType = dynamic(() => import('./wizard/step-0-behavior-type'), { ssr: false });
const Step1Student = dynamic(() => import('./wizard/step-1-student').then(m => ({ default: m.Step1Student })), { ssr: false });
const Step1Scanner = dynamic(() => import('./wizard/step-1-scanner').then(m => ({ default: m.Step1Scanner })), { ssr: false });
const Step2BehaviorCategory = dynamic(() => import('./wizard/step-2-behavior-category').then(m => ({ default: m.Step2BehaviorCategory })), { ssr: false });
const Step3Severity = dynamic(() => import('./wizard/step-3-severity').then(m => ({ default: m.Step3Severity })), { ssr: false });
const Step4Details = dynamic(() => import('./wizard/step-4-details').then(m => ({ default: m.Step4Details })), { ssr: false });
const Step5Review = dynamic(() => import('./wizard/step-5-review').then(m => ({ default: m.Step5Review })), { ssr: false });

interface BehaviorWizardFlowProps {
  initialStep?: number;
  onComplete: () => void;
  onCancel: () => void;
}

export function BehaviorWizardFlow({
  initialStep = 0,
  onComplete,
  onCancel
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

  // Update URL when step changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('step', currentStep.toString());
    router.replace(`?${params.toString()}`, { scroll: false });
  }, [currentStep, router, searchParams]);

  const totalSteps = 6;
  const accentColor = behaviorType === 'positive' ? 'purple' : behaviorType === 'negative' ? 'orange' : 'purple';

  const handleBack = () => {
    if (currentStep === 0) {
      onCancel();
    } else if (currentStep === 1 && useScanner) {
      setUseScanner(false);
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleBehaviorTypeSelect = (type: 'positive' | 'negative') => {
    setBehaviorType(type);
    setCurrentStep(1);
  };

  const handleStudentSelect = (studentId: number) => {
    setSelectedStudentId(studentId);
  };

  const handleStudentContinue = () => {
    setCurrentStep(2);
  };

  const handleBehaviorSelect = (behaviorId: string) => {
    setSelectedBehavior(behaviorId);
  };

  const handleBehaviorContinue = () => {
    setCurrentStep(3);
  };

  const handleSeveritySelect = (level: number) => {
    setSeverityLevel(level);
  };

  const handleSeverityContinue = () => {
    setCurrentStep(4);
  };

  const handleDetailsContinue = () => {
    setCurrentStep(5);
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

      // Map severity level to database format
      const severityLevelDb = severityLevel === 1 ? 'level_1' : severityLevel === 2 ? 'level_2' : 'level_3';

      // Insert behavior incident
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
          period_number: 2, // TODO: Get from context
          subject: 'اللغة العربية', // TODO: Get from context
          room: '207', // TODO: Get from context
          parent_notified: false,
          timestamp: new Date().toISOString(),
        } as any);

      if (insertError) throw insertError;

      // Show success animation
      setShowSuccess(true);
      
      // Wait for animation then complete
      setTimeout(() => {
        onComplete();
      }, 2500);
    } catch (error) {
      console.error('Failed to submit behavior:', error);
      alert('Failed to submit. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SharedLayout
        currentStep={currentStep}
        totalSteps={totalSteps}
        onBack={handleBack}
        accentColor={accentColor}
      >
        {currentStep === 0 && (
          <Step0BehaviorType onSelect={handleBehaviorTypeSelect} />
        )}

        {currentStep === 1 && behaviorType && !useScanner && (
          <Step1Student
            selectedStudentId={selectedStudentId}
            onSelectStudent={handleStudentSelect}
            onContinue={handleStudentContinue}
            onSwitchToScanner={() => setUseScanner(true)}
          />
        )}

        {currentStep === 1 && behaviorType && useScanner && (
          <Step1Scanner
            selectedStudentId={selectedStudentId}
            onSelectStudent={handleStudentSelect}
            onContinue={handleStudentContinue}
            onSwitchToList={() => setUseScanner(false)}
          />
        )}

        {currentStep === 2 && behaviorType && (
          <Step2BehaviorCategory
            behaviorType={behaviorType}
            selectedBehavior={selectedBehavior}
            onSelectBehavior={handleBehaviorSelect}
            onContinue={handleBehaviorContinue}
          />
        )}

        {currentStep === 3 && behaviorType && (
          <Step3Severity
            behaviorType={behaviorType}
            selectedLevel={severityLevel}
            onSelectLevel={handleSeveritySelect}
            onContinue={handleSeverityContinue}
          />
        )}

        {currentStep === 4 && behaviorType && (
          <Step4Details
            details={details}
            onDetailsChange={setDetails}
            onContinue={handleDetailsContinue}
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
      </SharedLayout>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/50 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              className="bg-white rounded-[2rem] p-8 shadow-2xl max-w-md mx-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', damping: 15, stiffness: 200 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center"
              >
                <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={3} />
              </motion.div>
              
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-2xl font-bold text-center text-gray-900 mb-2"
              >
                Successfully Recorded!
              </motion.h3>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-center gap-2 text-gray-600"
              >
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Completed in {Math.floor((Date.now() - startTime) / 1000)}s</span>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
