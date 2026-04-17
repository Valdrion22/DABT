import { Suspense } from 'react';
import { FindStudentPage } from './_components/FindStudentPage';
import FindStudentLoading from './loading';

export const metadata = {
  title: 'البحث عن طالب | Dabt',
  description: 'Find and request students',
}

// Disable static generation for this page since it uses React Query
export const dynamic = 'force-dynamic'

export default function Page() {
  return (
    <Suspense fallback={<FindStudentLoading />}>
      <FindStudentPage />
    </Suspense>
  );
}
