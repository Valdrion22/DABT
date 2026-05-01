import { Metadata } from 'next';
import { Suspense } from 'react';
import { AttendancePageClient } from './attendance-client';
import AttendanceLoading from './loading';
import { getTeacherScheduleToday, type ScheduleClass } from '@/lib/queries/attendance';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'الحضور | Attendance',
  description: 'إدارة حضور الطلاب | Student attendance management',
};

async function AttendancePageWrapper() {
  // Fetch schedule data on the server
  let schedule: ScheduleClass[] = [];
  let error: string | null = null;
  
  try {
    schedule = await getTeacherScheduleToday();
  } catch (err) {
    console.error('Error fetching schedule:', err);
    error = err instanceof Error ? err.message : 'Failed to load schedule';
  }
  
  return <AttendancePageClient initialSchedule={schedule} initialError={error} />;
}

export default function AttendancePage() {
  return (
    <Suspense fallback={<AttendanceLoading />}>
      <AttendancePageWrapper />
    </Suspense>
  );
}
