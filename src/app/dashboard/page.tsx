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

export default function DashboardPage() {
  const { user, session, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  // Aggressive timeout: If auth takes more than 2 seconds, redirect to login
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.error('❌ Dashboard: Auth timeout - redirecting to login');
        router.push('/login');
      }
    }, 2000);
    
    return () => clearTimeout(timeout);
  }, [isLoading, router]);

  // Redirect if not authenticated (in useEffect to avoid render-time navigation)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      console.log('🔐 Dashboard: Not authenticated, redirecting to login');
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  // Show loading while checking auth
  if (isLoading) {
    return <DashboardLoading />;
  }

  // Ensure we have valid user and session data
  if (!isAuthenticated || !user || !session) {
    // Don't redirect here - let useEffect handle it to avoid React warning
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
