'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { SharedLayout } from './wizard/shared-layout';
import { Step0Mode } from './wizard/step-0-mode';
import { Step1Student } from './wizard/step-1-student';
import { Step1Scanner } from './wizard/step-1-scanner';
import { Step2Destination } from './wizard/step-2-destination';
import { Step3Assign } from './wizard/step-3-assign-new';
import { Step4Details } from './wizard/step-4-details';
import { Step5Review } from './wizard/step-5-review';
interface DestinationWithTime { id: string; duration: number; }
interface StudentAssignment { studentId: number; destinationId: string | null; }
interface ExitWizardFlowProps { initialStep?: number; onComplete: () => void; onCancel: () => void; }
export function ExitWizardFlow({ initialStep = 0, onComplete, onCancel }: ExitWizardFlowProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<'single' | 'group' | null>(null);
  const [useScanner, setUseScanner] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [selectedDestinations, setSelectedDestinations] = useState<DestinationWithTime[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [reason, setReason] = useState('');
  
  // Update URL when step changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('step', currentStep.toString());
    router.replace(`?${params.toString()}`, { scroll: false });
  }, [currentStep, router, searchParams]);
  // Map internal step index to display step (single mode skips step 3)
  const getDisplayStep = () => {
    if (mode === 'single') {
      if (currentStep <= 2) return currentStep;
      return currentStep - 1; // 4→3, 5→4
    }
    return currentStep;
  };
  const displayStep = getDisplayStep();
  const displayTotalSteps = mode === 'single' ? 5 : 6;
  const handleBack = () => { if (currentStep === 0) { onCancel(); } else { setCurrentStep(currentStep - 1); } };
  const handleModeSelect = (selectedMode: 'single' | 'group') => { setMode(selectedMode); setCurrentStep(1); };
  const handleStudentToggle = (id: number) => { if (mode === 'single') { setSelectedStudentIds([id]); } else { setSelectedStudentIds(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]); } };
  const handleDestinationToggle = (id: string, duration: number) => { setSelectedDestinations(prev => { const existing = prev.find(d => d.id === id); if (existing) { return prev.filter(d => d.id !== id); } else { if (mode === 'single') { return [{ id, duration }]; } else { return [...prev, { id, duration }]; } } }); };
  const handleUpdateDuration = (id: string, duration: number) => { setSelectedDestinations(prev => prev.map(d => d.id === id ? { ...d, duration } : d)); };
  const handleUpdateAssignment = (studentId: number, destinationId: string) => { setAssignments(prev => { const existing = prev.find(a => a.studentId === studentId); if (existing) { return prev.map(a => a.studentId === studentId ? { ...a, destinationId: destinationId || null } : a); } else { return [...prev, { studentId, destinationId: destinationId || null }]; } }); };
  const handleStudentContinue = () => { if (mode === 'group') { setAssignments(selectedStudentIds.map(id => ({ studentId: id, destinationId: null }))); } setCurrentStep(2); };
  const handleDestinationContinue = () => { if (mode === 'single') { if (selectedStudentIds.length > 0 && selectedDestinations.length > 0) { setAssignments([{ studentId: selectedStudentIds[0], destinationId: selectedDestinations[0].id }]); } setCurrentStep(4); } else { setCurrentStep(3); } };
  const handleSubmit = async () => { setIsSubmitting(true); try { const supabase = createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) throw new Error('Not authenticated'); const { data: userData, error: userError } = await supabase.from('users').select('school_id').eq('id', user.id).single<{ school_id: string }>(); if (userError || !userData) throw new Error('User data not found'); const schoolId = userData.school_id; if (!schoolId) throw new Error('School not found'); const exitRequests = assignments.map(assignment => { const destination = selectedDestinations.find(d => d.id === assignment.destinationId); return { school_id: schoolId, student_id: assignment.studentId, destination_id: assignment.destinationId || selectedDestinations[0]?.id || 'other', requested_by: user.id, reason: reason || 'No reason provided', expected_duration_minutes: destination?.duration || 0, is_emergency: false, status: 'approved' as const, }; }); const { error } = await supabase.from('exit_requests').insert(exitRequests as any); if (error) throw error; onComplete(); } catch (error) { console.error('Failed to submit exit request:', error); alert('Failed to submit. Please try again.'); } finally { setIsSubmitting(false); } };
  return (<SharedLayout currentStep={displayStep} totalSteps={displayTotalSteps} onBack={handleBack} accentColor="purple">{currentStep === 0 && <Step0Mode onSelect={handleModeSelect} />}{currentStep === 1 && mode && !useScanner && <Step1Student mode={mode} selectedIds={selectedStudentIds} onToggle={handleStudentToggle} onContinue={handleStudentContinue} onSwitchToScanner={() => setUseScanner(true)} />}{currentStep === 1 && mode && useScanner && <Step1Scanner mode={mode} selectedIds={selectedStudentIds} onToggle={handleStudentToggle} onContinue={handleStudentContinue} onSwitchToList={() => setUseScanner(false)} />}{currentStep === 2 && mode && <Step2Destination mode={mode} selectedDestinations={selectedDestinations} onToggleDestination={handleDestinationToggle} onUpdateDuration={handleUpdateDuration} onContinue={handleDestinationContinue} />}{currentStep === 3 && mode === 'group' && <Step3Assign mode={mode} selectedStudentIds={selectedStudentIds} selectedDestinations={selectedDestinations} assignments={assignments} onUpdateAssignment={handleUpdateAssignment} onContinue={() => setCurrentStep(4)} />}{currentStep === 4 && <Step4Details reason={reason} onReasonChange={setReason} onContinue={() => setCurrentStep(5)} />}{currentStep === 5 && mode && <Step5Review mode={mode} selectedStudentIds={selectedStudentIds} selectedDestinations={selectedDestinations} assignments={assignments} reason={reason} isSubmitting={isSubmitting} onSubmit={handleSubmit} />}</SharedLayout>);
}
