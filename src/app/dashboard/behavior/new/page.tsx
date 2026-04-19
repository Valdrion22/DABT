'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { BehaviorWizardFlow } from '@/features/behavior/components/behavior-wizard-flow';

function BehaviorWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = parseInt(searchParams.get('step') || '0');

  return (
    <BehaviorWizardFlow
      initialStep={step}
      onComplete={() => router.push('/dashboard/behavior/success')}
      onCancel={() => router.push('/dashboard/behavior')}
    />
  );
}

export default function NewBehaviorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50" />}>
      <BehaviorWizardContent />
    </Suspense>
  );
}
