import { Metadata } from 'next';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { AttendancePageClient } from './attendance-client';
import AttendanceLoading from './loading';
import { AttendanceOverviewClient as PrincipalAttendanceOverviewClient } from '@/app/dashboard/principal/attendance/attendance-overview-client';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'الحضور | Attendance',
  description: 'إدارة حضور الطلاب | Student attendance management',
};

async function AttendancePageWrapper() {
  // This page now delegates to the client component
  // The client will fetch schedule data using the API
  return <AttendancePageClient initialSchedule={[]} initialError={null} />;
}

export default async function AttendancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role, id')
      .eq('auth_user_id', user.id)
      .single();

    if (
      userData?.school_id &&
      (userData.role === 'principal' ||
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
