import { redirect } from 'next/navigation';
import {
  getSchoolInfo,
  getStudentsForSchool,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { PrintAllClient } from './print-all-client';

export const dynamic = 'force-dynamic';

export default async function PrintAllPage() {
  let ctx;
  try {
    ctx = await requireStudentAffairsAccess();
  } catch (e) {
    const err = e instanceof Error ? e.message : 'UNAUTHORIZED';
    redirect(err === 'UNAUTHORIZED' ? '/login' : '/dashboard');
  }
  const [school, students] = await Promise.all([
    getSchoolInfo(ctx.schoolId),
    getStudentsForSchool(ctx.schoolId),
  ]);
  return <PrintAllClient school={school} initialStudents={students} />;
}
