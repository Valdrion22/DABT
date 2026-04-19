import { Suspense } from 'react';
import { getStudents } from '@/queries/students';
import { StudentsClient } from './students-client';
import StudentsLoading from './loading';

export const dynamic = 'force-dynamic';

async function StudentsData() {
  const { data: students } = await getStudents();
  return <StudentsClient students={students || []} />;
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<StudentsLoading />}>
      <StudentsData />
    </Suspense>
  );
}
