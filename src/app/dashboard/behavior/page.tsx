import { Suspense } from 'react';
import { getBehaviorIncidents } from '@/lib/api/server/queries/behavior';
import { getStudents } from '@/lib/api/server/queries/students';
import { BehaviorClientV2 } from './behavior-client-v2';
import BehaviorLoading from './loading';

export const dynamic = 'force-dynamic';

async function BehaviorData() {
  const [{ data: incidents }, { data: students }] = await Promise.all([
    getBehaviorIncidents(),
    getStudents(),
  ]);

  return (
    <BehaviorClientV2 incidents={incidents || []} students={students || []} />
  );
}

export default function BehaviorPage() {
  return (
    <Suspense fallback={<BehaviorLoading />}>
      <BehaviorData />
    </Suspense>
  );
}
