import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    // Check if user is principal or vice_principal
    if (!ALLOWED_LEADERSHIP_ROLES.includes(userData.role as (typeof ALLOWED_LEADERSHIP_ROLES)[number])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayISO = today.toISOString();
    const date = today.toISOString().split('T')[0];
    const startOfDay = `${date}T00:00:00`;
    const endOfDay = `${date}T23:59:59`;

    // Fetch all data in parallel
    const [
      studentsResult,
      attendanceResult,
      exitsResult,
      cardsResult,
      teacherStatsResult,
      classStatsResult,
    ] = await Promise.all([
      // Total students
      supabase
        .from('students')
        .select('id', { count: 'exact', head: true })
        .eq('school_id', userData.school_id)
        .eq('is_active', true),
      
      // Attendance records for today
      supabase
        .from('attendance_records')
        .select('student_id, status')
        .eq('school_id', userData.school_id)
        .gte('marked_at', startOfDay)
        .lte('marked_at', endOfDay),
      
      // Active and overdue exits
      supabase
        .from('exit_requests')
        .select('id, status')
        .eq('school_id', userData.school_id)
        .in('status', ['open', 'overdue']),
      
      // Active cards
      supabase
        .from('student_cards')
        .select('id, status, expires_at')
        .eq('school_id', userData.school_id)
        .eq('status', 'active'),
      
      // Active teachers today (started attendance session)
      supabase
        .from('attendance_sessions')
        .select('started_by')
        .eq('school_id', userData.school_id)
        .gte('started_at', todayISO),
      
      // Total classes
      supabase
        .from('sections')
        .select('id', { count: 'exact', head: true })
        .eq('school_id', userData.school_id)
        .eq('is_active', true),
    ]);

    const totalStudents = studentsResult.count || 0;
    const attendanceRecords = attendanceResult.data || [];
    const exits = exitsResult.data || [];
    const cards = cardsResult.data || [];
    const teacherSessions = teacherStatsResult.data || [];
    const totalClasses = classStatsResult.count || 0;

    // Calculate attendance stats
    const latestStatusByStudent = new Map<string, string>();
    for (const record of attendanceRecords) {
      if (!latestStatusByStudent.has(record.student_id)) {
        latestStatusByStudent.set(record.student_id, record.status || 'absent');
      }
    }

    let presentCount = 0;
    let lateCount = 0;
    let excusedCount = 0;

    for (const status of latestStatusByStudent.values()) {
      if (status === 'present') presentCount++;
      else if (status === 'late') lateCount++;
      else if (status === 'excused') excusedCount++;
    }

    const absentCount = Math.max(0, totalStudents - presentCount - lateCount - excusedCount);
    const attendanceRate = totalStudents > 0 
      ? Math.round((presentCount / totalStudents) * 100) 
      : 0;

    // Calculate exit stats
    const activeExits = exits.filter(e => e.status === 'open').length;
    const overdueExits = exits.filter(e => e.status === 'overdue').length;

    // Calculate card stats
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringCards = cards.filter(c => {
      if (!c.expires_at) return false;
      const expiryDate = new Date(c.expires_at);
      return expiryDate <= thirtyDaysFromNow && expiryDate > now;
    }).length;

    // Calculate teacher stats
    const uniqueTeachers = new Set(teacherSessions.map(s => s.started_by));
    const activeTeachers = uniqueTeachers.size;

    // Calculate classes not marked
    const markedSessions = await supabase
      .from('attendance_sessions')
      .select('section_id')
      .eq('school_id', userData.school_id)
      .gte('started_at', todayISO);
    
    const uniqueMarkedSections = new Set(markedSessions.data?.map(s => s.section_id) || []);
    const classesNotMarked = Math.max(0, totalClasses - uniqueMarkedSections.size);

    const data = {
      totalStudents,
      activeStudents: Math.max(0, totalStudents - absentCount),
      presentToday: presentCount,
      absentToday: absentCount,
      lateToday: lateCount,
      excusedToday: excusedCount,
      attendanceRate,
      activeExits,
      overdueExits,
      studentsOutside: activeExits + overdueExits,
      pendingReferrals: 0, // Referrals not implemented yet
      overdueReferrals: 0,
      incidentsToday: 0,
      urgentAlerts: overdueExits,
      activeHealthCards: cards.length,
      expiringCards,
      highRiskStudents: 0,
      activeTeachers,
      classesNotMarked,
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
