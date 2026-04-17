/**
 * Teacher Dashboard - DEPRECATED
 * 
 * This page is deprecated. All roles now use the unified dashboard at /dashboard
 * This file redirects to the main dashboard for backward compatibility.
 * 
 * @deprecated Use /dashboard instead
 */

import { redirect } from 'next/navigation';

export default async function TeacherDashboardPage() {
  // Redirect to unified dashboard
  redirect('/dashboard');
}
