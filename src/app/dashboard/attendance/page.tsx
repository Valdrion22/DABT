import { Metadata } from 'next';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { AttendancePageClient } from './attendance-client';
import AttendanceLoading from './loading';
import { getTeacherScheduleToday, type ScheduleClass } from '@/lib/queries/attendance';
import { AttendanceOverviewClient as PrincipalAttendanceOverviewClient } from '@/app/dashboard/principal/attendance/attendance-overview-client';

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

export default async function AttendancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role, id')
      .eq('id', user.id)
      .single();

    if (
      userData?.school_id &&
      (userData.role === 'principal' ||
        userData.role === 'assistant_principal' ||
        userData.role === 'vice_principal')
    ) {
      return (
        <PrincipalAttendanceOverviewClient
          schoolId={userData.school_id}
          userId={userData.id}
          userRole={userData.role}
        />
      );
    }
  }

  return (
    <Suspense fallback={<AttendanceLoading />}>
      <AttendancePageWrapper />
    </Suspense>
  );
}
