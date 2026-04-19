import { useState, useCallback } from 'react';

export interface WizardState<T> {
  currentStep: number;
  formData: T;
  isSubmitting: boolean;
  error: string | null;
}

export interface UseWizardStateReturn<T> {
  currentStep: number;
  formData: T;
  isSubmitting: boolean;
  error: string | null;
  goToStep: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  updateFormData: (updates: Partial<T>) => void;
  setIsSubmitting: (value: boolean) => void;
  setError: (error: string | null) => void;
  resetWizard: () => void;
}

export function useWizardState<T>(
  initialFormData: T,
  totalSteps: number,
  initialStep: number = 0
): UseWizardStateReturn<T> {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [formData, setFormData] = useState<T>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goToStep = useCallback((step: number) => {
    if (step >= 0 && step < totalSteps) {
      setCurrentStep(step);
      setError(null);
    }
  }, [totalSteps]);

  const nextStep = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
      setError(null);
    }
  }, [currentStep, totalSteps]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setError(null);
    }
  }, [currentStep]);

  const updateFormData = useCallback((updates: Partial<T>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  }, []);

  const resetWizard = useCallback(() => {
    setCurrentStep(initialStep);
    setFormData(initialFormData);
    setIsSubmitting(false);
    setError(null);
  }, [initialStep, initialFormData]);

  return {
    currentStep,
    formData,
    isSubmitting,
    error,
    goToStep,
    nextStep,
    previousStep,
    updateFormData,
    setIsSubmitting,
    setError,
    resetWizard,
  };
}
