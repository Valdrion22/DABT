import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  getHealthCardTemplates,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { HealthCardsClient } from './health-cards-client';
import { HealthCardsClient as PrincipalHealthCardsClient } from '@/app/dashboard/principal/health-cards/health-cards-client';

export const dynamic = 'force-dynamic';

export default async function HealthCardsPage() {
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
        <PrincipalHealthCardsClient
          schoolId={userData.school_id}
          userId={userData.id}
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

  const templates = await getHealthCardTemplates();

  return (
    <HealthCardsClient
      schoolId={ctx.schoolId}
      userId={ctx.userId}
      role={ctx.role}
      templates={templates}
    />
  );
}
