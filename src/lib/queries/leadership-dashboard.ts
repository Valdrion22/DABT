/**
 * Leadership Dashboard Queries
 * 
 * Queries for principal/assistant principal dashboards
 * - Referrals overview
 * - School-wide stats
 * - Administrative actions
 */

import { createClient } from '@/lib/supabase/server';

export interface ReferralOverview {
  totalToday: number;
  waitingArrival: number;
  overdueArrival: number;
  pendingDecision: number;
  resolved: number;
  referrals: Array<{
    id: string;
    student_id: number;
    student_name_ar: string;
    student_name_en: string;
    grade: string;
    section: string;
    teacher_id: string;
    teacher_name_ar: string;
    teacher_name_en: string;
    referred_at: string;
    expected_arrival_at: string;
    arrived_at: string | null;
    arrival_status: 'pending' | 'on_time' | 'late' | 'overdue';
    delay_minutes: number | null;
    admin_decision: string | null;
    decided_at: string | null;
    reason: string | null;
    severity_level: string | null;
  }>;
}

export async function getReferralOverview(schoolId: string): Promise<ReferralOverview> {
  const supabase = await createClient();
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const { data: referrals, error } = await supabase
    .from('administrative_referrals')
    .select(`
      id,
      student_id,
      teacher_id,
      referred_at,
      expected_arrival_at,
      arrived_at,
      arrival_status,
      delay_minutes,
      admin_decision,
      decided_at,
      reason,
      students!inner (
        full_name_ar,
        full_name_en,
        grade,
        section
      ),
      teachers:users!administrative_referrals_teacher_id_fkey (
        full_name_ar,
        full_name_en
      ),
      behavior_incidents!inner (
        severity_level
      )
    `)
    .eq('school_id', schoolId)
    .gte('referred_at', today.toISOString())
    .order('referred_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching referrals:', error);
    throw error;
  }
  
  const formattedReferrals = (referrals || []).map((r: any) => ({
    id: r.id,
    student_id: r.student_id,
    student_name_ar: r.students.full_name_ar,
    student_name_en: r.students.full_name_en,
    grade: r.students.grade,
    section: r.students.section,
    teacher_id: r.teacher_id,
    teacher_name_ar: r.teachers?.full_name_ar || '',
    teacher_name_en: r.teachers?.full_name_en || '',
    referred_at: r.referred_at,
    expected_arrival_at: r.expected_arrival_at,
    arrived_at: r.arrived_at,
    arrival_status: r.arrival_status,
    delay_minutes: r.delay_minutes,
    admin_decision: r.admin_decision,
    decided_at: r.decided_at,
    reason: r.reason,
    severity_level: r.behavior_incidents?.severity_level || null,
  }));
  
  const totalToday = formattedReferrals.length;
  const waitingArrival = formattedReferrals.filter(r => r.arrival_status === 'pending').length;
  const overdueArrival = formattedReferrals.filter(r => r.arrival_status === 'overdue').length;
  const pendingDecision = formattedReferrals.filter(r => r.arrived_at && !r.admin_decision).length;
  const resolved = formattedReferrals.filter(r => !!r.admin_decision).length;
  
  return {
    totalToday,
    waitingArrival,
    overdueArrival,
    pendingDecision,
    resolved,
    referrals: formattedReferrals,
  };
}
