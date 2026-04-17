'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ExitWizardStep0 } from '@/features/exits/components/wizard/step-0-mode';
import { ExitWizardStep1 } from '@/features/exits/components/wizard/step-1-selection';
import { ExitWizardStep2 } from '@/features/exits/components/wizard/step-2-destinations';
import { ExitWizardStep3 } from '@/features/exits/components/wizard/step-3-assignment';
import { ExitWizardComplete } from '@/features/exits/components/wizard/complete';

interface Student {
  id: number;
  name: string;
  grade: string;
  section: string;
  avatar?: string;
}

interface Destination {
  id: string;
  name: string;
  icon: string;
  defaultDuration: number;
  color: string;
}

interface StudentAssignment {
  studentId: number;
  destinationId: string;
  duration: number;
}

function ExitWizardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const step = parseInt(searchParams.get('step') || '0');
  const exitId = searchParams.get('newexit');

  const [mode, setMode] = useState<'single' | 'group'>('single');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [selectedDestinations, setSelectedDestinations] = useState<Destination[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);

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
    router.push(`/dashboard/exits/new?${params.toString()}`);
  };

  const handleStep0Complete = (exitMode: 'single' | 'group') => {
    setMode(exitMode);
    updateStep(1);
  };

  const handleStep1Complete = (students: Student[]) => {
    setSelectedStudents(students);
    updateStep(2);
  };

  const handleStep2Complete = (destinations: Destination[]) => {
    setSelectedDestinations(destinations);
    
    // Auto-assign if single student
    if (mode === 'single' && selectedStudents.length === 1 && destinations.length === 1) {
      setAssignments([{
        studentId: selectedStudents[0].id,
        destinationId: destinations[0].id,
        duration: destinations[0].defaultDuration
      }]);
      updateStep(4); // Skip to complete
    } else {
      updateStep(3);
    }
  };

  const handleStep3Complete = (finalAssignments: StudentAssignment[]) => {
    setAssignments(finalAssignments);
    updateStep(4);
  };

  const handleBack = () => {
    if (step > 0) {
      updateStep(step - 1);
    } else {
      router.push('/dashboard/exits');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-gradient-to-br from-zinc-50 via-white to-zinc-50 overflow-hidden">
      {step === 0 && (
        <ExitWizardStep0
          onComplete={handleStep0Complete}
          onBack={handleBack}
        />
      )}

      {step === 1 && (
        <ExitWizardStep1
          mode={mode}
          onComplete={handleStep1Complete}
          onBack={handleBack}
        />
      )}
      
      {step === 2 && (
        <ExitWizardStep2
          mode={mode}
          students={selectedStudents}
          onComplete={handleStep2Complete}
          onBack={handleBack}
        />
      )}
      
      {step === 3 && (
        <ExitWizardStep3
          students={selectedStudents}
          destinations={selectedDestinations}
          onComplete={handleStep3Complete}
          onBack={handleBack}
        />
      )}
      
      {step === 4 && (
        <ExitWizardComplete
          students={selectedStudents}
          assignments={assignments}
          destinations={selectedDestinations}
          onDone={() => router.push('/dashboard/exits')}
        />
      )}
    </div>
  );
}

export default function NewExitPage() {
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
        <ExitWizardContent />
      </Suspense>
    </>
  );
}
