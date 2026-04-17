'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { BehaviorWizardStep0 } from '@/features/behavior/components/wizard/step-0-type';
import { BehaviorWizardStep1 } from '@/features/behavior/components/wizard/step-1-student';
import { BehaviorWizardStep2 } from '@/features/behavior/components/wizard/step-2-violation';
import { BehaviorWizardStep3 } from '@/features/behavior/components/wizard/step-3-severity';
import { BehaviorWizardStep4 } from '@/features/behavior/components/wizard/step-4-confirm';
import { BehaviorWizardComplete } from '@/features/behavior/components/wizard/complete';
import type { Student, Violation, SeverityLevel } from '@/features/behavior/components/wizard/types';

function BehaviorWizardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const step = parseInt(searchParams.get('step') || '0');

  const [behaviorType, setBehaviorType] = useState<'positive' | 'negative'>('positive');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel | null>(null);
  const [notes, setNotes] = useState('');

  // Hide dashboard header when wizard is mounted
  useEffect(() => {
    document.body.setAttribute('data-wizard-active', 'true');
    return () => {
      document.body.removeAttribute('data-wizard-active');
    };
  }, []);

  const updateStep = (newStep: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('step', newStep.toString());
    router.push(`/dashboard/behavior/new?${params.toString()}`);
  };

  const handleStep0Complete = (type: 'positive' | 'negative') => {
    setBehaviorType(type);
    updateStep(1);
  };

  const handleStep1Complete = (students: Student[]) => {
    setSelectedStudents(students);
    updateStep(2);
  };

  const handleStep2Complete = (violation: Violation) => {
    setSelectedViolation(violation);
    updateStep(3);
  };

  const handleStep3Complete = (severity: SeverityLevel, notesText: string) => {
    setSelectedSeverity(severity);
    setNotes(notesText);
    updateStep(4);
  };

  const handleSubmit = async () => {
    // TODO: Submit to API
    console.log('Submitting:', {
      behaviorType,
      students: selectedStudents,
      violation: selectedViolation,
      severity: selectedSeverity,
      notes,
    });

    // Show success screen
    updateStep(5);
  };

  const handleBack = () => {
    if (step > 0) {
      updateStep(step - 1);
    } else {
      router.push('/dashboard');
    }
  };

  const handleDone = () => {
    router.push('/dashboard');
  };

  return (
    <div className="fixed inset-0 z-[60] bg-gradient-to-br from-zinc-50 via-white to-zinc-50 overflow-hidden">
      {step === 0 && (
        <BehaviorWizardStep0
          onComplete={handleStep0Complete}
          onBack={handleBack}
        />
      )}

      {step === 1 && (
        <BehaviorWizardStep1
          behaviorType={behaviorType}
          onComplete={handleStep1Complete}
          onBack={handleBack}
        />
      )}
      
      {step === 2 && selectedStudents.length > 0 && (
        <BehaviorWizardStep2
          student={selectedStudents[0]}
          behaviorType={behaviorType}
          onComplete={handleStep2Complete}
          onBack={handleBack}
        />
      )}
      
      {step === 3 && selectedStudents.length > 0 && selectedViolation && (
        <BehaviorWizardStep3
          student={selectedStudents[0]}
          violation={selectedViolation}
          behaviorType={behaviorType}
          onComplete={handleStep3Complete}
          onBack={handleBack}
        />
      )}
      
      {step === 4 && selectedStudents.length > 0 && selectedViolation && selectedSeverity && (
        <BehaviorWizardStep4
          student={selectedStudents[0]}
          violation={selectedViolation}
          severity={selectedSeverity}
          notes={notes}
          onSubmit={handleSubmit}
          onBack={handleBack}
        />
      )}
      
      {step === 5 && (
        <BehaviorWizardComplete
          onDone={handleDone}
        />
      )}
    </div>
  );
}

export default function NewBehaviorPage() {
  return (
    <>
      {/* Global styles to hide dashboard header when wizard is active */}
      <style jsx global>{`
        body[data-wizard-active="true"] header[class*="sticky"] {
          display: none !important;
        }
      `}</style>
      
      <Suspense fallback={
        <div className="fixed inset-0 z-[60] bg-gradient-to-br from-zinc-50 via-white to-zinc-50 flex items-center justify-center">
          <div className="text-zinc-400">Loading...</div>
        </div>
      }>
        <BehaviorWizardContent />
      </Suspense>
    </>
  );
}
