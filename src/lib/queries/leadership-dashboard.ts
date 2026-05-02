/**
 * Leadership Dashboard Queries
 * 
 * Queries for principal/assistant principal dashboards
 * - Referrals overview
 * - School-wide stats
 * - Administrative actions
 */

import { createClient } from '@/lib/supabase/server';
import { cachedDashboardStats } from '@/lib/cache/supabase-turso-adapter';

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
  const today = new Date();
  const dayKey = today.toISOString().split('T')[0];
  today.setHours(0, 0, 0, 0);

  return cachedDashboardStats(
    schoolId,
    `leadership_referrals:${dayKey}`,
    async () => {
      const supabase = await createClient();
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
    },
    120
  );
}

export interface LiveSchoolMovement {
  activeExits: number;
  overdueExits: number;
  exits: Array<{
    id: string;
    student_id: number;
    student_name_ar: string;
    student_name_en: string;
    grade: string;
    section: string;
    destination: string;
    requested_at: string;
    expected_return_at: string;
    actual_return_at: string | null;
    status: string;
    overdue_level: string | null;
    duration_minutes: number;
  }>;
}

export async function getLiveSchoolMovement(schoolId: string): Promise<LiveSchoolMovement> {
  return cachedDashboardStats(
    schoolId,
    'leadership_live_movement',
    async () => {
      const supabase = await createClient();
      const { data: exits, error } = await supabase
        .from('exit_requests')
        .select(`
          id,
          student_id,
          destination_custom,
          requested_at,
          expected_return_at,
          actual_return_at,
          status,
          overdue_level,
          duration_minutes,
          students!inner (
            full_name_ar,
            full_name_en,
            grade,
            section
          ),
          exit_destinations (
            name_en,
            name_ar
          )
        `)
        .eq('school_id', schoolId)
        .in('status', ['approved', 'overdue'])
        .order('requested_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching live movement:', error);
        throw error;
      }

      const formattedExits = (exits || []).map((e: any) => ({
        id: e.id,
        exit_id: e.id,
        student_id: e.student_id,
        student_name_ar: e.students.full_name_ar,
        student_name_en: e.students.full_name_en,
        grade: e.students.grade,
        section: e.students.section,
        destination: e.destination_custom || e.exit_destinations?.name_en || 'Unknown',
        destination_name_en: e.destination_custom || e.exit_destinations?.name_en || 'Unknown',
        destination_name_ar: e.destination_custom || e.exit_destinations?.name_ar || 'غير معروف',
        requested_at: e.requested_at,
        expected_return_at: e.expected_return_at,
        actual_return_at: e.actual_return_at,
        status: e.status,
        overdue_level: e.overdue_level,
        overdue_minutes: e.status === 'overdue' ? Math.floor((Date.now() - new Date(e.expected_return_at).getTime()) / 60000) : null,
        duration_minutes: e.duration_minutes,
        has_health_card: false, // Will be populated below
      }));

      // Get health cards for students
      if (formattedExits.length > 0) {
        const studentIds = formattedExits.map((e: any) => e.student_id);
        const { data: healthCards } = await supabase
          .from('health_cards')
          .select('student_id')
          .in('student_id', studentIds)
          .eq('is_active', true);

        const healthCardSet = new Set((healthCards || []).map((h: any) => h.student_id));
        formattedExits.forEach((exit: any) => {
          exit.has_health_card = healthCardSet.has(exit.student_id);
        });
      }

      const activeExits = formattedExits.filter((e: any) => e.status === 'approved').length;
      const overdueExits = formattedExits.filter((e: any) => e.status === 'overdue').length;

      return {
        activeExits,
        overdueExits,
        exits: formattedExits,
      };
    },
    60
  );
}

export interface AttendanceOverview {
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
  firstPeriodLateCount: number;
  classesByStatus: Array<{
    grade: string;
    section: string;
    present: number;
    absent: number;
    late: number;
    attendance_rate: number;
  }>;
  lateStudents: Array<{
    id: number;
    full_name_ar: string;
    full_name_en: string;
    grade: string;
    section: string;
    late_count_today: number;
    close_to_threshold: boolean;
  }>;
}

export async function getAttendanceOverview(
  schoolId: string,
  date?: string
): Promise<AttendanceOverview> {
  const targetDate = date ? new Date(`${date}T00:00:00`) : new Date();
  const dayKey = targetDate.toISOString().split('T')[0];
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);
  return cachedDashboardStats(
    schoolId,
    `leadership_attendance_overview:${dayKey}`,
    async () => {
      const supabase = await createClient();
      const [{ data: students, error: studentsError }, { data: attendanceLogs, error: logsError }] =
        await Promise.all([
          supabase
            .from('students')
            .select('id, full_name_ar, full_name_en, grade, section')
            .eq('school_id', schoolId)
            .eq('is_active', true),
          supabase
            .from('attendance_logs')
            .select('student_id, status, scanned_at')
            .eq('school_id', schoolId)
            .gte('scanned_at', startOfDay.toISOString())
            .lte('scanned_at', endOfDay.toISOString()),
        ]);

      if (studentsError) {
        console.error('Error fetching students for attendance overview:', studentsError);
        throw studentsError;
      }

      if (logsError) {
        console.error('Error fetching attendance logs for attendance overview:', logsError);
        throw logsError;
      }

      const latestStatusByStudent = new Map<number, string>();
      for (const log of attendanceLogs || []) {
        if (!latestStatusByStudent.has(log.student_id)) {
          latestStatusByStudent.set(log.student_id, log.status || 'absent');
        }
      }

      const totalStudents = (students || []).length;
      let presentCount = 0;
      let lateCount = 0;
      let excusedCount = 0;

      const classesMap = new Map<string, { grade: string; section: string; total: number; present: number; late: number; excused: number }>();
      for (const student of students || []) {
        const status = latestStatusByStudent.get(student.id) || 'absent';

        if (status === 'present') presentCount++;
        else if (status === 'late') lateCount++;
        else if (status === 'excused') excusedCount++;

        const key = `${student.grade}-${student.section}`;
        if (!classesMap.has(key)) {
          classesMap.set(key, {
            grade: student.grade,
            section: student.section,
            total: 0,
            present: 0,
            late: 0,
            excused: 0,
          });
        }

        const classStats = classesMap.get(key)!;
        classStats.total += 1;
        if (status === 'present') classStats.present += 1;
        if (status === 'late') classStats.late += 1;
        if (status === 'excused') classStats.excused += 1;
      }

      const absentCount = Math.max(0, totalStudents - presentCount - lateCount - excusedCount);
      const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

      const classesByStatus = Array.from(classesMap.values()).map((c) => ({
        grade: c.grade,
        section: c.section,
        present: c.present,
        late: c.late,
        absent: Math.max(0, c.total - c.present - c.late - c.excused),
        attendance_rate: c.total > 0 ? Math.round((c.present / c.total) * 100) : 0,
      }));

      const lateThreshold = 3;
      const lateStudentsMap = new Map<number, number>();
      for (const log of attendanceLogs || []) {
        if (log.status === 'late') {
          lateStudentsMap.set(log.student_id, (lateStudentsMap.get(log.student_id) || 0) + 1);
        }
      }

      const studentById = new Map((students || []).map((s) => [s.id, s]));
      const lateStudents = Array.from(lateStudentsMap.entries())
        .map(([studentId, lateCountToday]) => {
          const student = studentById.get(studentId);
          if (!student) return null;
          return {
            id: student.id,
            full_name_ar: student.full_name_ar,
            full_name_en: student.full_name_en || '',
            grade: student.grade,
            section: student.section,
            late_count_today: lateCountToday,
            close_to_threshold: lateCountToday >= lateThreshold - 1,
          };
        })
        .filter(Boolean)
        .sort((a: any, b: any) => b.late_count_today - a.late_count_today) as AttendanceOverview['lateStudents'];

      return {
        totalStudents,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        attendanceRate,
        firstPeriodLateCount: lateCount,
        classesByStatus,
        lateStudents,
      };
    },
    120
  );
}

export interface CardPermissionSummary {
  activeHealthCards: number;
  temporaryCards: number;
  yearlyCards: number;
  permanentCards: number;
  expiringWithin7Days: number;
  expiringWithin30Days: number;
  expiredCards: number;
  cards: Array<{
    id: string;
    student_id: number;
    student_name_ar: string;
    student_name_en: string;
    grade: string;
    section: string;
    condition_type: string;
    is_active: boolean;
    allow_early_dismissal: boolean;
    allow_assembly_entry: boolean;
    allow_recess_entry: boolean;
    extra_time_minutes: number;
    expires_at: string | null;
    days_until_expiry: number | null;
  }>;
}

export async function getCardPermissionSummary(schoolId: string): Promise<CardPermissionSummary> {
  return cachedDashboardStats(
    schoolId,
    'leadership_health_cards',
    async () => {
      const supabase = await createClient();
      const { data: cards, error } = await supabase
        .from('health_cards')
        .select(`
          id,
          student_id,
          condition_type,
          is_active,
          allow_early_dismissal,
          allow_assembly_entry,
          allow_recess_entry,
          extra_time_minutes,
          expires_at,
          created_at,
          students!inner (
            full_name_ar,
            full_name_en,
            grade,
            section
          )
        `)
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching health cards:', error);
        throw error;
      }

      const now = new Date();
      const oneDayMs = 24 * 60 * 60 * 1000;

      const formattedCards = (cards || []).map((card: any) => {
        const expiryDate = card.expires_at ? new Date(card.expires_at) : null;
        const daysUntilExpiry = expiryDate
          ? Math.ceil((expiryDate.getTime() - now.getTime()) / oneDayMs)
          : null;

        return {
          id: card.id,
          student_id: card.student_id,
          student_name_ar: card.students?.full_name_ar || '',
          student_name_en: card.students?.full_name_en || '',
          grade: card.students?.grade || '',
          section: card.students?.section || '',
          condition_type: card.condition_type || 'other',
          is_active: Boolean(card.is_active),
          allow_early_dismissal: Boolean(card.allow_early_dismissal),
          allow_assembly_entry: Boolean(card.allow_assembly_entry),
          allow_recess_entry: Boolean(card.allow_recess_entry),
          extra_time_minutes: Number(card.extra_time_minutes || 0),
          expires_at: card.expires_at || null,
          days_until_expiry: daysUntilExpiry,
        };
      });

      const activeHealthCards = formattedCards.filter((c) => c.is_active).length;
      const permanentCards = formattedCards.filter((c) => c.expires_at === null).length;
      const temporaryCards = formattedCards.filter(
        (c) => c.expires_at !== null && c.days_until_expiry !== null && c.days_until_expiry <= 30
      ).length;
      const yearlyCards = formattedCards.filter(
        (c) => c.expires_at !== null && c.days_until_expiry !== null && c.days_until_expiry > 30
      ).length;
      const expiringWithin7Days = formattedCards.filter(
        (c) => c.is_active && c.days_until_expiry !== null && c.days_until_expiry >= 0 && c.days_until_expiry <= 7
      ).length;
      const expiringWithin30Days = formattedCards.filter(
        (c) => c.is_active && c.days_until_expiry !== null && c.days_until_expiry >= 0 && c.days_until_expiry <= 30
      ).length;
      const expiredCards = formattedCards.filter(
        (c) => c.days_until_expiry !== null && c.days_until_expiry < 0
      ).length;

      return {
        activeHealthCards,
        temporaryCards,
        yearlyCards,
        permanentCards,
        expiringWithin7Days,
        expiringWithin30Days,
        expiredCards,
        cards: formattedCards,
      };
    },
    300
  );
}
