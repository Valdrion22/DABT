import { redirect } from 'next/navigation';
import {
  getSchoolInfo,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { PrintStudentClient } from './print-student-client';

export const dynamic = 'force-dynamic';

export default async function PrintStudentPage() {
  let ctx;
  try {
    ctx = await requireStudentAffairsAccess();
  } catch (e) {
    const err = e instanceof Error ? e.message : 'UNAUTHORIZED';
    redirect(err === 'UNAUTHORIZED' ? '/login' : '/dashboard');
  }
  const school = await getSchoolInfo(ctx.schoolId);
  return <PrintStudentClient school={school} schoolId={ctx.schoolId} userId={ctx.userId} />;
}
