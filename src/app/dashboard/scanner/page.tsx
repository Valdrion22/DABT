/**
 * Scanner Page - DEPRECATED
 * This standalone scanner route is deprecated.
 * Scanner is now embedded in each feature page:
 * - Attendance: /dashboard/attendance
 * - Behavior: /dashboard/behavior/wizard
 * - Exit: /dashboard/exits/new
 * 
 * Redirecting to dashboard...
 */

import { redirect } from 'next/navigation';

export default async function ScannerPage() {
  // Redirect to dashboard - scanner is now embedded in feature pages
  redirect('/dashboard');
}
