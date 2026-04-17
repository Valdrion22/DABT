'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';
import { BehaviorWizardStep0 } from '@/features/behavior/components/wizard/step-0-type';
import { BehaviorWizardStep1 } from '@/features/behavior/components/wizard/step-1-student';
import { BehaviorWizardStep2 } from '@/features/behavior/components/wizard/step-2-violation';
import { BehaviorWizardStep3 } from '@/features/behavior/components/wizard/step-3-severity';
import { BehaviorWizardComplete } from '@/features/behavior/components/wizard/complete';
import { createBehaviorIncident } from '@/mutations/behavior';
import type { Student, Violation, SeverityLevel } from '@/features/behavior/components/wizard/types';

type WizardStep = 'type' | 'student' | 'violation' | 'severity' | 'complete';

export default function BehaviorWizardPage() {
  const router = useRouter();
  const { session } = useAuth();
  const [currentStep, setCurrentStep] = useState<WizardStep>('type');
  const [behaviorType, setBehaviorType] = useState<'positive' | 'negative'>('positive');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityLevel | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTypeComplete = (type: 'positive' | 'negative') => {
    setBehaviorType(type);
    setCurrentStep('student');
  };

  const handleStudentComplete = (students: Student[]) => {
    setSelectedStudents(students);
    setCurrentStep('violation');
  };

  const handleViolationComplete = (violation: Violation) => {
    setSelectedViolation(violation);
    setCurrentStep('severity');
  };

  const handleSeverityComplete = async (severity: SeverityLevel, additionalNotes: string) => {
    setSelectedSeverity(severity);
    setNotes(additionalNotes);
    setIsSubmitting(true);

    try {
      // Get school_id and teacher_id from session
      const schoolId = session?.schoolId || 1;
      const teacherId = session?.userId || 1;
      
      // Submit for each selected student
      for (const student of selectedStudents) {
        await createBehaviorIncident({
          student_id: student.id,
          school_id: schoolId,
          teacher_id: teacherId,
          class_id: null,
          behavior_type: behaviorType,
          incident_type: selectedViolation!.id,
          violation_type: selectedViolation!.id,
          violation_category: 'general',
          custom_violation: null,
          details: additionalNotes || null,
          period_number: null,
          subject: null,
          room: 'Room 207',
          severity_level: `level_${severity.level}` as 'level_1' | 'level_2' | 'level_3',
          description_ar: additionalNotes,
          location: 'Room 207', // TODO: Get from context
          reported_by: 1, // TODO: Get from auth context (teacher ID)
          incident_time: new Date().toISOString(),
          timestamp: new Date().toISOString(),
          status: 'logged',
          parent_notified: false,
          resolution_status: 'pending',
          timer_start: severity.level === 3 ? new Date().toISOString() : null,
          timer_duration: severity.level === 3 ? 240 : null, // 4 minutes for level 3
        });
      }

      // Show success
      setCurrentStep('complete');
    } catch (error) {
      console.error('Failed to create incidents:', error);
      alert('Failed to record incidents. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = () => {
    router.push('/dashboard/behavior');
  };

  const handleBack = () => {
    if (currentStep === 'student') {
      setCurrentStep('type');
    } else if (currentStep === 'violation') {
      setCurrentStep('student');
    } else if (currentStep === 'severity') {
      setCurrentStep('violation');
    } else {
      router.push('/dashboard/behavior');
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 overflow-hidden">
      {currentStep === 'type' && (
        <BehaviorWizardStep0
          onComplete={handleTypeComplete}
          onBack={handleBack}
        />
      )}

      {currentStep === 'student' && (
        <BehaviorWizardStep1
          behaviorType={behaviorType}
          onComplete={handleStudentComplete}
          onBack={handleBack}
        />
      )}

      {currentStep === 'violation' && selectedStudents.length > 0 && (
        <BehaviorWizardStep2
          student={selectedStudents[0]} // Show first student for context
          onComplete={handleViolationComplete}
          onBack={handleBack}
        />
      )}

      {currentStep === 'severity' && selectedStudents.length > 0 && selectedViolation && (
        <BehaviorWizardStep3
          student={selectedStudents[0]} // Show first student for context
          violation={selectedViolation}
          onComplete={handleSeverityComplete}
          onBack={handleBack}
        />
      )}

      {currentStep === 'complete' && (
        <BehaviorWizardComplete onDone={handleComplete} />
      )}

      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-lg font-semibold text-zinc-900">
              Recording for {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''}...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
