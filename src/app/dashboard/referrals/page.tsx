import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireStudentAffairsAccess } from '@/lib/api/server/queries/student-affairs';
import { ReferralsClient } from './referrals-client';
import { ReferralsClient as PrincipalReferralsClient } from '@/app/dashboard/principal/referrals/referrals-client';

export const dynamic = 'force-dynamic';

export default async function ReferralsPage() {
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
        <PrincipalReferralsClient
          schoolId={userData.school_id}
          userId={userData.id}
          userRole={userData.role}
        />
      );
    }
  }

  let ctx;
  try {
    ctx = await requireStudentAffairsAccess();
  } catch (e) {
    const err = e instanceof Error ? e.message : 'UNAUTHORIZED';
    redirect(err === 'UNAUTHORIZED' ? '/login' : '/dashboard');
  }
  return <ReferralsClient schoolId={ctx.schoolId} userId={ctx.userId} />;
}
