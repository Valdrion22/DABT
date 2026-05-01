import { redirect } from 'next/navigation';

export default async function PrincipalDashboardPage() {
  redirect('/dashboard');
}
