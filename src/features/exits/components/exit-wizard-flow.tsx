"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X, RefreshCw, HelpCircle } from "lucide-react";
import { SharedLayout } from "./wizard/shared-layout";
import { Step0Mode } from "./wizard/step-0-mode";
import { Step1Student } from "./wizard/step-1-student";
import { Step2Destination } from "./wizard/step-2-destination";
import { Step3Assign } from "./wizard/step-3-assign-new";
import { Step4Details } from "./wizard/step-4-details";
import { Step5Review } from "./wizard/step-5-review";
import { parseError, retryWithBackoff, type AppError } from "@/lib/utils/error-recovery";
import { useKeyboardShortcuts } from "@/lib/hooks/useKeyboardShortcuts";
interface DestinationWithTime {
  id: string;
  duration: number;
}
interface StudentAssignment {
  studentId: string;
  destinationId: string | null;
}
interface ExitWizardFlowProps {
  initialStep?: number;
  onComplete: () => void;
  onCancel: () => void;
}
export function ExitWizardFlow({
  initialStep = 0,
  onComplete,
  onCancel,
}: ExitWizardFlowProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<"single" | "group" | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedDestinations, setSelectedDestinations] = useState<
    DestinationWithTime[]
  >([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [reason, setReason] = useState("");
  const [errorInfo, setErrorInfo] = useState<AppError | null>(null);
  const [retryCount, setRetryCount] = useState(0);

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
      params.set("step", currentStep.toString());
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [currentStep, router, searchParams]);
  // Map internal step index to display step (single mode skips step 3)
  const getDisplayStep = () => {
    if (mode === "single") {
      if (currentStep <= 2) return currentStep;
      return currentStep - 1; // 4→3, 5→4
    }
    return currentStep;
  };
  const displayStep = getDisplayStep();
  const displayTotalSteps = mode === "single" ? 5 : 6;
  const handleBack = () => {
    if (currentStep === 0) {
      onCancel();
    } else {
      setCurrentStep(currentStep - 1);
    }
  };
  const handleModeSelect = (selectedMode: "single" | "group") => {
    setMode(selectedMode);
    setCurrentStep(1);
  };
  const handleStudentToggle = (id: string) => {
    if (mode === "single") {
      setSelectedStudentIds([id]);
    } else {
      setSelectedStudentIds((prev) =>
        prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id],
      );
    }
  };
  const handleDestinationToggle = (id: string, duration: number) => {
    setSelectedDestinations((prev) => {
      const existing = prev.find((d) => d.id === id);
      if (existing) {
        return prev.filter((d) => d.id !== id);
      } else {
        if (mode === "single") {
          return [{ id, duration }];
        } else {
          return [...prev, { id, duration }];
        }
      }
    });
  };
  const handleUpdateDuration = (id: string, duration: number) => {
    setSelectedDestinations((prev) =>
      prev.map((d) => (d.id === id ? { ...d, duration } : d)),
    );
  };
  const handleUpdateAssignment = (studentId: string, destinationId: string) => {
    setAssignments((prev) => {
      const existing = prev.find((a) => a.studentId === studentId);
      if (existing) {
        return prev.map((a) =>
          a.studentId === studentId
            ? { ...a, destinationId: destinationId || null }
            : a,
        );
      } else {
        return [...prev, { studentId, destinationId: destinationId || null }];
      }
    });
  };
  const handleStudentContinue = () => {
    if (mode === "group") {
      setAssignments(
        selectedStudentIds.map((id) => ({
          studentId: id,
          destinationId: null,
        })),
      );
    }
    setCurrentStep(2);
  };
  const handleDestinationContinue = () => {
    if (mode === "single") {
      if (selectedStudentIds.length > 0 && selectedDestinations.length > 0) {
        setAssignments([
          {
            studentId: selectedStudentIds[0],
            destinationId: selectedDestinations[0].id,
          },
        ]);
      }
      setCurrentStep(4);
    } else {
      setCurrentStep(3);
    }
  };
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorInfo(null);
    
    try {
      // Use retry logic with exponential backoff
      await retryWithBackoff(
        async () => {
          const { createExitRequest } = await import('@/lib/api/server/mutations/exits');
          
          // Submit each exit request individually
          const results = await Promise.all(
            assignments.map(async (assignment) => {
              const destination = selectedDestinations.find(
                (d) => d.id === assignment.destinationId,
              );
              const durationMinutes = destination?.duration || 15;
              const destinationId = assignment.destinationId || null;
              
              const fullReason = `${reason || 'Exit request'} - Destination: ${destination?.id || 'Other'}, Duration: ${durationMinutes} min`;
              
              const result = await createExitRequest(
                assignment.studentId,
                fullReason,
                destinationId,
                durationMinutes
              );
              
              if (!result || !result.success) {
                throw new Error(result?.error || 'Failed to create exit request');
              }
              
              return result;
            })
          );
          
          return results;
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

      onComplete();
    } catch (error) {
      console.error('Failed to submit exit request:', error);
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
    // Open support contact (email, help desk, etc.)
    window.location.href = 'mailto:support@school.edu.om?subject=Exit Request Error';
  };
  return (
    <>
      <SharedLayout
        currentStep={displayStep}
        totalSteps={displayTotalSteps}
        onBack={handleBack}
        accentColor="purple"
      >
      {currentStep === 0 && <Step0Mode onSelect={handleModeSelect} />}
      {currentStep === 1 && mode && (
        <Step1Student
          mode={mode}
          selectedIds={selectedStudentIds}
          onToggle={handleStudentToggle}
          onContinue={handleStudentContinue}
        />
      )}
      {currentStep === 2 && mode && (
        <Step2Destination
          mode={mode}
          selectedDestinations={selectedDestinations}
          onToggleDestination={handleDestinationToggle}
          onUpdateDuration={handleUpdateDuration}
          onContinue={handleDestinationContinue}
        />
      )}
      {currentStep === 3 && mode === "group" && (
        <Step3Assign
          mode={mode}
          selectedStudentIds={selectedStudentIds as any}
          selectedDestinations={selectedDestinations}
          assignments={assignments as any}
          onUpdateAssignment={handleUpdateAssignment as any}
          onContinue={() => setCurrentStep(4)}
        />
      )}
      {currentStep === 4 && (
        <Step4Details
          reason={reason}
          onReasonChange={setReason}
          onContinue={() => setCurrentStep(5)}
        />
      )}
      {currentStep === 5 && mode && (
        <Step5Review
          mode={mode}
          selectedStudentIds={selectedStudentIds as any}
          selectedDestinations={selectedDestinations}
          assignments={assignments as any}
          reason={reason}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
      )}
      </SharedLayout>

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
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div className="flex-1 pt-1">
                  <h3 id="error-dialog-title" className="text-lg font-bold text-gray-900 mb-2">
                    {errorInfo.type === 'network' && 'Connection Error'}
                    {errorInfo.type === 'permission' && 'Permission Denied'}
                    {errorInfo.type === 'validation' && 'Validation Error'}
                    {errorInfo.type === 'server' && 'Server Error'}
                    {errorInfo.type === 'timeout' && 'Request Timeout'}
                    {errorInfo.type === 'unknown' && 'Cannot Submit Exit Request'}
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
                        ? 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-500'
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
