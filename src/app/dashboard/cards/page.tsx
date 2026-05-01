import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  getCardsStats,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { CardsClient } from './cards-client';
import { CardsOverviewClient as PrincipalCardsOverviewClient } from '@/app/dashboard/principal/cards/cards-overview-client';

export const dynamic = 'force-dynamic';

export default async function CardsPage() {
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
        <PrincipalCardsOverviewClient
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
  const stats = await getCardsStats(ctx.schoolId);
  return <CardsClient stats={stats} />;
}
