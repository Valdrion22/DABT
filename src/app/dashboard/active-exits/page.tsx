import { redirect } from 'next/navigation';
import {
  getActiveExits,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { ActiveExitsClient } from './active-exits-client';

export const dynamic = 'force-dynamic';

export default async function ActiveExitsPage() {
  let ctx;
  try {
    ctx = await requireStudentAffairsAccess();
  } catch (e) {
    const err = e instanceof Error ? e.message : 'UNAUTHORIZED';
    redirect(err === 'UNAUTHORIZED' ? '/login' : '/dashboard');
  }
  const exits = await getActiveExits(ctx.schoolId);
  return (
    <ActiveExitsClient
      schoolId={ctx.schoolId}
      userId={ctx.userId}
      initialExits={exits}
    />
  );
}
