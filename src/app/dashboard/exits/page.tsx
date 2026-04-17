import { Suspense } from 'react';
import { getExitRequests } from '@/queries/exits';
import { getStudents } from '@/queries/students';
import { ExitsClient } from './exits-client';
import ExitsLoading from './loading';

async function ExitsData() {
  const [{ data: exitRequests }, { data: students }] = await Promise.all([
    getExitRequests(),
    getStudents(),
  ]);

  return <ExitsClient exitRequests={exitRequests || []} students={students || []} />;
}

export default function ExitsPage() {
  return (
    <Suspense fallback={<ExitsLoading />}>
      <ExitsData />
    </Suspense>
  );
}
