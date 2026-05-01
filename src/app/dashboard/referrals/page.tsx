import { redirect } from 'next/navigation';
import { requireStudentAffairsAccess } from '@/lib/api/server/queries/student-affairs';
import { ReferralsClient } from './referrals-client';

export const dynamic = 'force-dynamic';

export default async function ReferralsPage() {
  let ctx;
  try {
    ctx = await requireStudentAffairsAccess();
  } catch (e) {
    const err = e instanceof Error ? e.message : 'UNAUTHORIZED';
    redirect(err === 'UNAUTHORIZED' ? '/login' : '/dashboard');
  }
  return <ReferralsClient schoolId={ctx.schoolId} userId={ctx.userId} />;
}
