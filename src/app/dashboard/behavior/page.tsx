import { Suspense } from 'react';
import { getBehaviorIncidents } from '@/lib/api/server/queries/behavior';
import { getStudents } from '@/lib/api/server/queries/students';
import { BehaviorClient } from './behavior-client';
import BehaviorLoading from './loading';
async function BehaviorData() {
  const [{ data: incidents }, { data: students }] = await Promise.all([
    getBehaviorIncidents(),
    getStudents(),
  ]);

  return (
    <TranslationProvider initialNamespaces={['behavior', 'common']}>
      <BehaviorClient incidents={incidents || []} students={students || []} />
    </TranslationProvider>
  );
}

export default function BehaviorPage() {
  return (
    <Suspense fallback={<BehaviorLoading />}>
      <BehaviorData />
    </Suspense>
  );
}
