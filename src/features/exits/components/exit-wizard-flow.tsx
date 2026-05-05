"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X } from "lucide-react";
import { SharedLayout } from "./wizard/shared-layout";
import { Step0Mode } from "./wizard/step-0-mode";
import { Step1Student } from "./wizard/step-1-student";
import { Step2Destination } from "./wizard/step-2-destination";
import { Step3Assign } from "./wizard/step-3-assign-new";
import { Step4Details } from "./wizard/step-4-details";
import { Step5Review } from "./wizard/step-5-review";
interface DestinationWithTime {
  id: string;
  duration: number;
}
interface StudentAssignment {
  studentId: number;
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
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [selectedDestinations, setSelectedDestinations] = useState<
    DestinationWithTime[]
  >([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
  const handleStudentToggle = (id: number) => {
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
  const handleUpdateAssignment = (studentId: number, destinationId: string) => {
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
    setErrorMessage(null);
    
    try {
      // Use Server Mutation - call individually for each student
      const { createExitRequest } = await import('@/lib/api/server/mutations/exits');
      
      // Submit each exit request individually
      const results = await Promise.all(
        assignments.map(async (assignment) => {
          try {
            const destination = selectedDestinations.find(
              (d) => d.id === assignment.destinationId,
            );
            const durationMinutes = destination?.duration || 15;
            const destinationId = assignment.destinationId || null;
            
            // Format reason with destination info
            const fullReason = `${reason || 'Exit request'} - Destination: ${destination?.id || 'Other'}, Duration: ${durationMinutes} min`;
            
            const result = await createExitRequest(
              assignment.studentId, 
              fullReason,
              destinationId,
              durationMinutes
            );
            
            return result;
          } catch (error) {

            console.error('Exit request error:', error);
            return {
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error'
            };
          }
        })
      );
      
      // Check if any failed
      const failed = results.filter(r => !r || !r.success);
      if (failed.length > 0) {
        const errorMsg = failed[0]?.error || 'Failed to create exit request';
        console.error('Failed exit requests:', failed);
        throw new Error(errorMsg);
      }

      onComplete();
    } catch (error) {

      console.error('Failed to submit exit request:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      setErrorMessage(errorMsg);
      setIsSubmitting(false);
    }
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
          selectedStudentIds={selectedStudentIds}
          selectedDestinations={selectedDestinations}
          assignments={assignments}
          onUpdateAssignment={handleUpdateAssignment}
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
          selectedStudentIds={selectedStudentIds}
          selectedDestinations={selectedDestinations}
          assignments={assignments}
          reason={reason}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
      )}
      </SharedLayout>

      {/* Error Message Overlay */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setErrorMessage(null)}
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
                onClick={() => setErrorMessage(null)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>

              {/* Error icon */}
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" strokeWidth={2.5} />
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Cannot Submit Exit Request
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
              </div>

              {/* Action button */}
              <button
                onClick={() => setErrorMessage(null)}
                className="w-full mt-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
