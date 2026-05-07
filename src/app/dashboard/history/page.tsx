/**
 * History Page - Redesigned
 *
 * Matches dashboard design language: server component with client component
 * Uses real Supabase data only - no mock data
 * No double shell - /dashboard/layout.tsx already provides DashboardLayout
 *
 * @version 2.1.0
 */

import { redirect } from 'next/navigation';
import { getCurrentUser, getUserSchoolId } from '@/lib/supabase/server';
import { createClient } from '@/lib/supabase/server';
import { HistoryClient } from './history-client';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const supabase = await createClient();

  // Use getUser() for secure authentication
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

  if (!authUser || authError) {
    redirect('/login');
  }

  const [user, schoolId] = await Promise.all([
    getCurrentUser(),
    getUserSchoolId(),
  ]);

  if (!user || !schoolId) {
    redirect('/login');
  }

  // Get user role and person_id for teacher-scoped queries
  const { data: userData } = await supabase
    .from('profiles')
    .select('role, person_id, full_name_en, full_name_ar')
    .eq('auth_user_id', user.id)
    .maybeSingle() as any;

  if (!userData) {
    redirect('/login');
  }

  const role = userData.role;
  const personId = userData.person_id;
  const today = new Date().toISOString().split('T')[0];

  // Fetch initial summary stats in parallel
  const [attendanceCount, exitCount, behaviorCount] = await Promise.all([
    supabase
      .from('attendance_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('mode', 'attendance')
      .gte('started_at', `${today}T00:00:00`),
    supabase
      .from('exit_requests')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .gte('requested_at', `${today}T00:00:00`),
    supabase
      .from('behavior_records')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .gte('created_at', `${today}T00:00:00`),
  ]);

  const initialStats = {
    attendanceToday: attendanceCount.count || 0,
    exitsToday: exitCount.count || 0,
    incidentsToday: behaviorCount.count || 0,
    totalToday: (attendanceCount.count || 0) + (exitCount.count || 0) + (behaviorCount.count || 0),
  };

  return (
    <HistoryClient
      role={role}
      schoolId={schoolId}
      teacherId={personId}
      initialStats={initialStats}
    />
  );
}
