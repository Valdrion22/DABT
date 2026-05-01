import { redirect } from 'next/navigation';
import { requireStudentAffairsAccess } from '@/lib/api/server/queries/student-affairs';
import { LateReturnsClient } from './late-returns-client';

export const dynamic = 'force-dynamic';

export default async function LateReturnsPage() {
  let ctx;
  try {
    ctx = await requireStudentAffairsAccess();
  } catch (e) {
    const err = e instanceof Error ? e.message : 'UNAUTHORIZED';
    redirect(err === 'UNAUTHORIZED' ? '/login' : '/dashboard');
  }
  return <LateReturnsClient schoolId={ctx.schoolId} userId={ctx.userId} />;
}
