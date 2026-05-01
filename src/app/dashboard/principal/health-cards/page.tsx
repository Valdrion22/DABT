import { redirect } from 'next/navigation';

export default async function HealthCardsPage() {
  redirect('/dashboard/health-cards');
}
