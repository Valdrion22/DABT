/**
 * Main Dashboard Page - ULTRA-FAST CLIENT-SIDE
 * 
 * Unified dashboard that shows different content based on user role
 * All roles use the same page with role-specific data and UI
 * 
 * @version 3.0.0 - Pure client-side for instant loading
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';
import { DashboardClient } from '@/app/dashboard/dashboard-client';
import DashboardLoading from './loading';

// Roles with a dedicated dashboard page. The generic /dashboard view has no UI
// for these roles and renders blank — send each one to the page that actually
// has content. Each target page guards its own role, so a misrouted user is
// bounced back here (no infinite loop).
const ROLE_DASHBOARDS: Record<string, string> = {
  principal: '/dashboard/principal',
  vice_principal: '/dashboard/principal',
  student_affairs: '/dashboard/student-affairs',
  attendance_officer: '/dashboard/attendance-officer',
};

export default function DashboardPage() {
  const { user, session, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect if not authenticated - ONLY after loading completes
  useEffect(() => {
    // Wait for auth to finish loading before making any decisions
    if (isLoading) return;

    if (!isAuthenticated) {
      console.log('🔐 Dashboard: Not authenticated, redirecting to login');
      router.push('/login');
      return;
    }

    if (session) {
      const target = ROLE_DASHBOARDS[session.role];
      if (target) {
        router.replace(target);
      }
    }
  }, [isLoading, isAuthenticated, session, router]);

  // Show loading while checking auth
  if (isLoading) {
    return <DashboardLoading />;
  }

  // Ensure we have valid user and session data
  if (!isAuthenticated || !user || !session) {
    // Don't redirect here - let useEffect handle it to avoid React warning
    return <DashboardLoading />;
  }

  // While the role-specific redirect is in flight, keep showing the loader so
  // we don't flash an empty teacher dashboard for a non-teacher role.
  if (ROLE_DASHBOARDS[session.role]) {
    return <DashboardLoading />;
  }

  const role = session.role;
  const userName = user.name || user.email?.split('@')[0] || 'User';
  const userNameAr = user.nameAr || user.name || user.email?.split('@')[0] || 'المستخدم';
  const schoolId = session.schoolId || '';

  // All stats start at 0, client will fetch them instantly from cache
  const initialStats = {
    totalStudents: 0,
    attendanceRate: 0,
    studentsMarked: 0,
    classesToday: 0,
    needsAttention: 0,
    pendingExits: 0,
    pendingIncidents: 0,
  };

  const initialActivity: any[] = [];

  // Render instantly with cached data
  return (
    <DashboardClient
      role={role}
      userName={userName}
      userNameAr={userNameAr}
      initialStats={initialStats}
      initialActivity={initialActivity}
      schoolId={schoolId}
    />
  );
}
