"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SharedLayout } from "./wizard/shared-layout";
import { Step0Mode } from "./wizard/step-0-mode";
import { Step1Student } from "./wizard/step-1-student";
import { Step1Scanner } from "./wizard/step-1-scanner";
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
  const [useScanner, setUseScanner] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [selectedDestinations, setSelectedDestinations] = useState<
    DestinationWithTime[]
  >([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [reason, setReason] = useState("");

  // Update URL when step changes (debounced to prevent spam)
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const urlStep = params.get("step");
    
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
    try {
      // Use Server Mutation - call individually for each student
      const { createExitRequest } = await import('@/lib/api/server/mutations/exits');
      
      // Submit each exit request individually
      const results = await Promise.all(
        assignments.map(async (assignment) => {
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
          console.log('Exit request result:', result);
          return result;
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
      alert(`Failed to submit: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <SharedLayout
      currentStep={displayStep}
      totalSteps={displayTotalSteps}
      onBack={handleBack}
      accentColor="purple"
    >
      {currentStep === 0 && <Step0Mode onSelect={handleModeSelect} />}
      {currentStep === 1 && mode && !useScanner && (
        <Step1Student
          mode={mode}
          selectedIds={selectedStudentIds}
          onToggle={handleStudentToggle}
          onContinue={handleStudentContinue}
          onSwitchToScanner={() => setUseScanner(true)}
        />
      )}
      {currentStep === 1 && mode && useScanner && (
        <Step1Scanner
          mode={mode}
          selectedIds={selectedStudentIds}
          onToggle={handleStudentToggle}
          onContinue={handleStudentContinue}
          onSwitchToList={() => setUseScanner(false)}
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
  );
}
