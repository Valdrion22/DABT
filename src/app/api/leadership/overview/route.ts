import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  getReferralOverview,
  getLiveSchoolMovement,
  getAttendanceOverview,
  getCardPermissionSummary,
} from '@/lib/queries/leadership-dashboard';

const ALLOWED_LEADERSHIP_ROLES = ['principal', 'vice_principal'] as const;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's school_id and role
    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    // Check if user is principal or vice_principal
    if (!ALLOWED_LEADERSHIP_ROLES.includes(userData.role as (typeof ALLOWED_LEADERSHIP_ROLES)[number])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get teacher activity stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayISO = today.toISOString();

    const [referrals, movement, attendance, cards, teacherStats, classStats] = await Promise.all([
      getReferralOverview(userData.school_id),
      getLiveSchoolMovement(userData.school_id),
      getAttendanceOverview(userData.school_id),
      getCardPermissionSummary(userData.school_id),
      // Active teachers today (started attendance session)
      supabase
        .from('scan_sessions')
        .select('teacher_id', { count: 'exact', head: false })
        .eq('school_id', userData.school_id)
        .gte('started_at', todayISO)
        .then(({ data }) => {
          const uniqueTeachers = new Set(data?.map(s => s.teacher_id) || []);
          return uniqueTeachers.size;
        }),
      // Classes not marked yet (total classes - classes with attendance today)
      supabase
        .from('classes')
        .select('id', { count: 'exact' })
        .eq('school_id', userData.school_id)
        .eq('active', true)
        .then(async ({ count: totalClasses }) => {
          const { data: markedClasses } = await supabase
            .from('scan_sessions')
            .select('class_id')
            .eq('school_id', userData.school_id)
            .gte('started_at', todayISO);
          const uniqueMarked = new Set(markedClasses?.map(s => s.class_id) || []);
          return Math.max(0, (totalClasses || 0) - uniqueMarked.size);
        }),
    ]);

    const data = {
      totalStudents: attendance.totalStudents,
      activeStudents: Math.max(0, attendance.totalStudents - attendance.absentCount),
      presentToday: attendance.presentCount,
      absentToday: attendance.absentCount,
      lateToday: attendance.lateCount,
      excusedToday: attendance.excusedCount,
      attendanceRate: attendance.attendanceRate,
      activeExits: movement.activeExits,
      overdueExits: movement.overdueExits,
      studentsOutside: movement.activeExits + movement.overdueExits,
      pendingReferrals: referrals.waitingArrival + referrals.pendingDecision,
      overdueReferrals: referrals.overdueArrival,
      incidentsToday: referrals.totalToday,
      urgentAlerts: movement.overdueExits + referrals.overdueArrival,
      activeHealthCards: cards.activeHealthCards,
      expiringCards: cards.expiringWithin30Days,
      highRiskStudents: referrals.overdueArrival,
      activeTeachers: teacherStats,
      classesNotMarked: classStats,
    };

    return NextResponse.json(data);
  } catch (error) {

    console.error('Error fetching leadership overview:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
