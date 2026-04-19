/**
 * Main Dashboard Page - REFACTORED
 * 
 * Unified dashboard that shows different content based on user role
 * All roles use the same page with role-specific data and UI
 * 
 * @version 2.1.0 - Optimized with Suspense boundaries for instant shell rendering
 */

import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getCurrentUser, getUserSchoolId } from '@/lib/supabase/server';
import { createClient } from '@/lib/supabase/server';
import { DashboardClient } from '@/app/dashboard/dashboard-client';
import DashboardLoading from './loading';

// PERFORMANCE: Use dynamic rendering to get fresh data on each request
export const dynamic = 'force-dynamic';

// Separate data fetching into its own async component for streaming
async function DashboardData() {
  // OPTIMIZED: Fetch all data in parallel for maximum speed
  const [user, schoolId, supabase] = await Promise.all([
    getCurrentUser(),
    getUserSchoolId(),
    createClient(),
  ]);
  
  if (!user || !schoolId) {
    redirect('/login');
  }

  // Get user's role from users table
  type UserRole = 'teacher' | 'principal' | 'vice_principal' | 'student_affairs' | 'absence_officer' | 'yard_supervisor' | 'parent';
  
  interface UserData {
    role: UserRole;
    full_name_ar: string;
    full_name_en: string;
  }
  
  // OPTIMIZED: Fetch user data and stats in parallel
  const [userDataResult, studentsResult, exitsResult, incidentsResult] = await Promise.all([
    (supabase
      .from('users')
      .select('role, full_name_ar, full_name_en')
      .eq('id', user.id)
      .maybeSingle() as unknown) as Promise<{ data: UserData | null; error: any }>,
    
    supabase
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true),
    
    supabase
      .from('exit_requests')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('status', 'pending'),
    
    supabase
      .from('behavior_incidents')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('resolution_status', 'pending'),
  ]);

  const { data: userData, error: userError } = userDataResult;

  if (userError || !userData) {
    redirect('/login');
  }

  const role = userData.role;
  const userName = userData.full_name_en || userData.full_name_ar || user.email?.split('@')[0] || 'User';

  const initialStats = {
    totalStudents: studentsResult.count || 0,
    attendanceRate: 0,
    studentsMarked: 0,
    classesToday: 0,
    needsAttention: incidentsResult.count || 0,
    pendingExits: exitsResult.count || 0,
    pendingIncidents: incidentsResult.count || 0,
  };

  const initialActivity: any[] = [];

  // Pass data to unified client component
  return (
    <DashboardClient
      role={role}
      userName={userName}
      initialStats={initialStats}
      initialActivity={initialActivity}
      schoolId={schoolId}
    />
  );
}

export default function DashboardPage() {
  // PERFORMANCE FIX 4: Suspense boundary for streaming
  // Shell renders immediately, data streams in
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardData />
    </Suspense>
  );
}