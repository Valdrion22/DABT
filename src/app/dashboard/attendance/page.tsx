import { Metadata } from 'next';
import { Suspense } from 'react';
import { AttendancePageClient } from './attendance-client';
import AttendanceLoading from './loading';

export const metadata: Metadata = {
  title: 'الحضور | Attendance',
  description: 'إدارة حضور الطلاب | Student attendance management',
};

export default function AttendancePage() {
  return (
    <Suspense fallback={<AttendanceLoading />}>
      <AttendancePageClient />
    </Suspense>
  );
}
