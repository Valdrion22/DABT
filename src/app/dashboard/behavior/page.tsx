import { Suspense } from 'react';
import { getRecentBehaviorIncidents } from '@/lib/queries/behavior';
import { getStudents, getCurrentUserSchoolId } from '@/lib/queries/students';
import { BehaviorClient } from './behavior-client';
import BehaviorLoading from './loading';

export const dynamic = 'force-dynamic';

async function BehaviorData() {
  const schoolId = await getCurrentUserSchoolId();
  
  const [incidents, students] = await Promise.all([
    getRecentBehaviorIncidents(schoolId, 50),
    getStudents(schoolId),
  ]);

  return (
    <BehaviorClient incidents={incidents || []} students={students as any || []} />
  );
}

export default function BehaviorPage() {
  return (
    <Suspense fallback={<BehaviorLoading />}>
      <BehaviorData />
    </Suspense>
  );
}
