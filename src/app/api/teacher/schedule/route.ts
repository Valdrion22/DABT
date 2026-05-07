/**
 * OPTIMIZED Teacher Schedule API
 * 
 * Replaces N+1 query pattern with single efficient query
 * Reduces database requests from 2N+1 to 3 total queries
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const requestedTeacherId = searchParams.get('teacherId');

    if (!requestedTeacherId) {
      return NextResponse.json(
        { error: 'Teacher ID required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    // Get user's school_id
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    const schoolId = userData?.school_id;
    if (!schoolId) {
      return NextResponse.json({ error: 'School ID not found' }, { status: 400 });
    }

    const isLeadership = ['admin', 'principal', 'vice_principal'].includes(userData.role);
    if (!isLeadership && requestedTeacherId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const teacherId = requestedTeacherId;

    const today = new Date();
    const dayOfWeek = today.getDay();
    const todayStr = today.toISOString().split('T')[0];

    // QUERY 1: Get teacher's class sessions with schedule templates (ONE query with JOIN)
    const { data: sessions, error: sessionsError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        period_id,
        schedule_templates!inner (
          period_number,
          period_name,
          start_time,
          end_time
        )
      `)
      .eq('started_by', teacherId)
      .eq('school_id', schoolId)
      .eq('day_of_week', dayOfWeek)
      .eq('is_active', true)
      .order('period_id', { ascending: true });

    if (sessionsError) {
      console.error('Error fetching sessions:', sessionsError);
      return NextResponse.json({ error: sessionsError.message }, { status: 500 });
    }

    if (!sessions || sessions.length === 0) {
      return NextResponse.json({
        schedule: [],
        stats: {
          totalClasses: 0,
          totalStudents: 0,
          studentsMarked: 0,
          attendanceRate: 0,
        },
      });
    }

    // QUERY 2: Get ALL attendance for today (ONE query, not N queries)
    const { data: attendance, error: attendanceError } = await supabase
      .from('attendance_sessions')
      .select('id, grade, section, subject, period_number, present_count, absent_count, late_count, status')
      .eq('started_by', teacherId)
      .eq('attendance_date', todayStr)
      .eq('mode', 'attendance')
      .eq('status', 'completed');

    if (attendanceError) {
      console.error('Error fetching attendance:', attendanceError);
    }

    // QUERY 3: Get student counts ONLY for teacher's grade-sections (ONE query, not N queries)
    // Extract unique grade-sections from teacher's sessions
    const teacherGradeSections = Array.from(new Set(sessions.map((s: any) => `${s.grade}-${s.section}`)));
    
    console.log('📚 Teacher grade-sections:', teacherGradeSections);
    
    // Build OR conditions for grade-section pairs
    let studentsQuery = supabase
      .from('students')
      .select('grade, section')
      .eq('school_id', schoolId)
      .eq('is_active', true);
    
    // Filter by teacher's grade-sections only
    if (teacherGradeSections.length > 0) {
      // Use OR filter for each grade-section pair
      const orConditions = teacherGradeSections.map(gs => {
        const [grade, section] = gs.split('-');
        return `and(grade.eq.${grade},section.eq.${section})`;
      }).join(',');
      studentsQuery = studentsQuery.or(orConditions);
      console.log('🔍 OR conditions:', orConditions);
    }
    
    const { data: students, error: studentsError } = await studentsQuery;

    if (studentsError) {
      console.error('Error fetching students:', studentsError);
    } else {
      console.log('✅ Students fetched:', students?.length, 'students');
    }

    // Build lookup maps (in-memory, no additional DB calls)
    const attendanceMap = new Map<string, any>();
    (attendance || []).forEach((a: any) => {
      const key = `${a.grade}-${a.section}-${a.subject}-${a.period_number}`;
      attendanceMap.set(key, a);
    });

    // Build student count map - count ONCE per grade-section
    const studentCountMap = new Map<string, number>();
    (students || []).forEach((s: any) => {
      const key = `${s.grade}-${s.section}`;
      if (!studentCountMap.has(key)) {
        studentCountMap.set(key, 0);
      }
      studentCountMap.set(key, studentCountMap.get(key)! + 1);
    });

    // Build schedule with attendance data (no additional queries)
    const now = new Date();
    // Get local time in Oman timezone (UTC+4)
    const omanTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Muscat' }));
    const currentTime = omanTime.toTimeString().slice(0, 5); // HH:MM

    const schedule = sessions.map((session: any) => {
      const template = session.schedule_templates;
      const classKey = `${session.grade}-${session.section}`;
      const attendanceKey = `${session.grade}-${session.section}-${session.subject}-${template.period_number}`;

      const attendanceRecord = attendanceMap.get(attendanceKey);
      const totalStudents = studentCountMap.get(classKey) || 0;

      // Determine status - compare times as strings (HH:MM format)
      let status: 'past' | 'current' | 'upcoming' = 'upcoming';
      if (currentTime >= template.end_time) {
        status = 'past';
      } else if (currentTime >= template.start_time && currentTime < template.end_time) {
        status = 'current';
      }

      return {
        id: session.id,
        period_number: template.period_number,
        period_name: template.period_name,
        start_time: template.start_time,
        end_time: template.end_time,
        subject: session.subject,
        grade: session.grade,
        section: session.section,
        room: session.room,
        session_id: attendanceRecord?.id || null,
        attendance_taken: !!attendanceRecord,
        present_count: attendanceRecord?.present_count || 0,
        absent_count: attendanceRecord?.absent_count || 0,
        late_count: attendanceRecord?.late_count || 0,
        total_students: totalStudents,
        status,
      };
    });

    // Calculate stats (in-memory)
    // Track unique grade-sections to avoid counting same students multiple times
    const uniqueGradeSections = new Set<string>();
    let totalStudents = 0;
    let studentsMarked = 0;

    schedule.forEach((cls: any) => {
      const classKey = `${cls.grade}-${cls.section}`;
      
      // Only count students once per grade-section
      if (!uniqueGradeSections.has(classKey)) {
        uniqueGradeSections.add(classKey);
        totalStudents += cls.total_students;
        console.log(`  📊 Counting ${cls.grade}-${cls.section}: ${cls.total_students} students`);
      }
      
      if (cls.attendance_taken) {
        studentsMarked += cls.present_count + cls.absent_count + cls.late_count;
      }
    });

    console.log('📈 Final stats:', {
      totalClasses: schedule.length,
      uniqueGradeSections: Array.from(uniqueGradeSections),
      totalStudents,
      studentsMarked,
      attendanceRate: totalStudents > 0 ? Math.round((studentsMarked / totalStudents) * 100) : 0,
    });

    const attendanceRate = totalStudents > 0 ? Math.round((studentsMarked / totalStudents) * 100) : 0;

    return NextResponse.json({
      schedule,
      stats: {
        totalClasses: schedule.length,
        totalStudents,
        studentsMarked,
        attendanceRate,
      },
    });
  } catch (error) {

    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
