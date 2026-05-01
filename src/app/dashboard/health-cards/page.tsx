import { redirect } from 'next/navigation';
import {
  getHealthCardTemplates,
  requireStudentAffairsAccess,
} from '@/lib/api/server/queries/student-affairs';
import { HealthCardsClient } from './health-cards-client';

export const dynamic = 'force-dynamic';

export default async function HealthCardsPage() {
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
