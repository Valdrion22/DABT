'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ExitWizardFlow } from '@/features/exits/components/exit-wizard-flow';

function ExitWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = parseInt(searchParams.get('step') || '0');

  return (
    <ExitWizardFlow
      initialStep={step}
      onComplete={() => router.push('/dashboard/exits/success')}
      onCancel={() => router.push('/dashboard/exits')}
    />
  );
}

export default function NewExitPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50" />}>
      <ExitWizardContent />
    </Suspense>
  );
}
