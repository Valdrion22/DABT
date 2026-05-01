import { redirect } from 'next/navigation';

export default async function AttendanceOverviewPage() {
  redirect('/dashboard/attendance');
}
