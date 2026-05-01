import { redirect } from 'next/navigation';

export default async function CardsOverviewPage() {
  redirect('/dashboard/cards');
}
