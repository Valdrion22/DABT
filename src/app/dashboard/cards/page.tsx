import { redirect } from 'next/navigation';
import {
  getCardsStats,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { CardsClient } from './cards-client';

export const dynamic = 'force-dynamic';

export default async function CardsPage() {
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
