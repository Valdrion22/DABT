'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, X, RefreshCw, HelpCircle } from 'lucide-react';
import { BehaviorSharedLayout } from './wizard/shared-layout';
import { Step0BehaviorType } from './wizard/step-0-behavior-type';
import { Step1Student } from './wizard/step-1-student';
import { Step2BehaviorCategory } from './wizard/step-2-behavior-category';
import { Step3Severity } from './wizard/step-3-severity';
import { Step4Details } from './wizard/step-4-details';
import { Step5Review } from './wizard/step-5-review';
import { parseError, retryWithBackoff, type AppError } from '@/lib/utils/error-recovery';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';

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
  const [errorInfo, setErrorInfo] = useState<AppError | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Form state
  const [behaviorType, setBehaviorType] = useState<'positive' | 'negative' | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedBehavior, setSelectedBehavior] = useState<string | null>(null);
  const [severityLevel, setSeverityLevel] = useState<number>(1);
  const [details, setDetails] = useState('');

  // Keyboard shortcut to close error modal
  useKeyboardShortcuts({
    shortcuts: [
      {
        key: 'Escape',
        callback: () => setErrorInfo(null),
        description: 'Close error dialog',
      },
    ],
    enabled: errorInfo !== null,
  });

  // Update URL when step changes (debounced to prevent spam)
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const urlStep = params.get('step');
    
    // Only update if step actually changed
    if (urlStep !== currentStep.toString()) {
      params.set('step', currentStep.toString());
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [currentStep, router, searchParams]);

  const totalSteps = 6;
  const accentColor = behaviorType === 'positive' ? 'emerald' : behaviorType === 'negative' ? 'orange' : 'purple';

  const handleBack = () => {
    if (currentStep === 0) {
      onCancel();
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorInfo(null);
    
    try {
      // Validate required fields
      if (!selectedStudentId) {
        throw new Error('Please select a student');
      }
      
      if (!behaviorType) {
        throw new Error('Please select behavior type');
      }
      
      if (!selectedBehavior) {
        throw new Error('Please select a behavior category');
      }
      
      // Use retry logic with exponential backoff
      await retryWithBackoff(
        async () => {
          const { createBehaviorIncident } = await import('@/lib/api/server/mutations/behavior');
          
          const severityLevelDb = severityLevel === 1 ? 'level_1' : severityLevel === 2 ? 'level_2' : 'level_3';

          const result = await createBehaviorIncident({
            student_id: selectedStudentId,
            type: behaviorType,
            incident_type: selectedBehavior,
            severity_level: severityLevelDb as 'level_1' | 'level_2' | 'level_3',
            description: details || 'No additional details provided',
            description_ar: details || 'لا توجد تفاصيل إضافية',
            incident_time: new Date().toISOString(),
          });

          if (!result.success) {
            throw new Error(result.error || 'Failed to create behavior incident');
          }

          return result;
        },
        {
          maxRetries: 3,
          initialDelay: 1000,
          onRetry: (attempt, error) => {
            setRetryCount(attempt);
            console.log(`Retry attempt ${attempt}:`, error.message);
          },
        }
      );

      setShowSuccess(true);
      setTimeout(() => onComplete(), 2500);
    } catch (error) {
      console.error('Failed to submit behavior:', error);
      const parsedError = parseError(error);
      setErrorInfo(parsedError);
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    setErrorInfo(null);
    setRetryCount(0);
    handleSubmit();
  };

  const handleContactSupport = () => {
    window.location.href = 'mailto:support@school.edu.om?subject=Behavior Incident Error';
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

        {currentStep === 1 && behaviorType && (
          <Step1Student
            selectedStudentId={selectedStudentId}
            onSelectStudent={setSelectedStudentId}
            onContinue={() => setCurrentStep(2)}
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
            studentId={selectedStudentId as any}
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
                Success!
              </motion.h3>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message Overlay - Enhanced with recovery options */}
      <AnimatePresence>
        {errorInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setErrorInfo(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="error-dialog-title"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setErrorInfo(null)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
                aria-label="Close error dialog"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>

              {/* Error icon */}
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-orange-600" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div className="flex-1 pt-1">
                  <h3 id="error-dialog-title" className="text-lg font-bold text-gray-900 mb-2">
                    {errorInfo.type === 'network' && 'Connection Error'}
                    {errorInfo.type === 'permission' && 'Permission Denied'}
                    {errorInfo.type === 'validation' && 'Validation Error'}
                    {errorInfo.type === 'server' && 'Server Error'}
                    {errorInfo.type === 'timeout' && 'Request Timeout'}
                    {errorInfo.type === 'unknown' && 'Cannot Submit Behavior'}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {errorInfo.userMessage}
                  </p>
                  {retryCount > 0 && (
                    <p className="text-xs text-gray-500 mt-2">
                      Retry attempt: {retryCount}/3
                    </p>
                  )}
                </div>
              </div>

              {/* Recovery Actions */}
              <div className="space-y-2 mt-4">
                {errorInfo.recoveryOptions.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (option.action === 'retry') {
                        handleRetry();
                      } else if (option.action === 'contact-support') {
                        handleContactSupport();
                      } else if (option.action === 'go-back') {
                        setErrorInfo(null);
                        handleBack();
                      } else if (option.action === 'refresh') {
                        window.location.reload();
                      } else if (option.callback) {
                        option.callback();
                      }
                    }}
                    className={`w-full py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      option.action === 'retry'
                        ? 'bg-orange-500 hover:bg-orange-600 text-white focus:ring-orange-500'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700 focus:ring-gray-300'
                    }`}
                    aria-label={option.label}
                  >
                    {option.action === 'retry' && <RefreshCw className="w-4 h-4" aria-hidden="true" />}
                    {option.action === 'contact-support' && <HelpCircle className="w-4 h-4" aria-hidden="true" />}
                    {option.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
