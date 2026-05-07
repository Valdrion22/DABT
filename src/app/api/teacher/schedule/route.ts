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
      .select('id, school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    const schoolId = userData?.school_id;
    if (!schoolId) {
      return NextResponse.json({ error: 'School ID not found' }, { status: 400 });
    }

    const isLeadership = ['admin', 'principal', 'vice_principal'].includes(userData.role);

    // teacher_schedules.teacher_profile_id references profiles.id, not auth.users.id.
    // Frontend may pass either the auth UUID (legacy parseUser behavior) or the profile UUID.
    // Resolve to a profile.id before querying.
    let teacherId: string;
    if (!isLeadership) {
      if (requestedTeacherId !== user.id && requestedTeacherId !== userData.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      teacherId = userData.id;
    } else {
      const { data: targetProfile } = await supabase
        .from('profiles')
        .select('id')
        .or(`id.eq.${requestedTeacherId},auth_user_id.eq.${requestedTeacherId}`)
        .eq('school_id', schoolId)
        .maybeSingle();
      teacherId = targetProfile?.id ?? requestedTeacherId;
    }

    const today = new Date();
    const dayOfWeek = today.getDay();
    const todayStr = today.toISOString().split('T')[0];

    // QUERY 1: Get teacher's schedules with periods (ONE query with JOIN)
    const { data: sessions, error: sessionsError } = await supabase
      .from('teacher_schedules')
      .select(`
        id,
        period_id,
        class_id,
        section_id,
        periods!inner (
          period_number,
          name,
          starts_at,
          ends_at
        ),
        classes!inner (
          name,
          grades!inner (
            name
          )
        ),
        sections!inner (
          name
        )
      `)
      .eq('teacher_profile_id', teacherId)
      .eq('school_id', schoolId)
      .or(`day_of_week.is.null,day_of_week.eq.${dayOfWeek}`)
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
      .select('id, class_id, section_id, period_id, present_count, expected_count, status')
      .eq('started_by', teacherId)
      .eq('attendance_date', todayStr)
      .eq('status', 'finalized');

    if (attendanceError) {
      console.error('Error fetching attendance:', attendanceError);
    }

    // QUERY 3: Get student counts ONLY for teacher's class-sections (ONE query, not N queries)
    // Use a pipe separator since UUIDs contain hyphens.
    const teacherClassSectionPairs: Array<{ classId: string; sectionId: string }> = Array.from(
      new Map(sessions.map((s: any) => [`${s.class_id}|${s.section_id}`, { classId: s.class_id as string, sectionId: s.section_id as string }])).values()
    );

    console.log('📚 Teacher class-sections:', teacherClassSectionPairs);

    let studentsQuery = supabase
      .from('students')
      .select('class_id, section_id')
      .eq('school_id', schoolId)
      .eq('is_active', true);

    if (teacherClassSectionPairs.length > 0) {
      const orConditions = teacherClassSectionPairs
        .map(({ classId, sectionId }) => `and(class_id.eq.${classId},section_id.eq.${sectionId})`)
        .join(',');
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
      const key = `${a.class_id}-${a.section_id}-${a.period_id}`;
      attendanceMap.set(key, a);
    });

    // Build student count map - count ONCE per class-section
    const studentCountMap = new Map<string, number>();
    (students || []).forEach((s: any) => {
      const key = `${s.class_id}-${s.section_id}`;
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
      const period = session.periods;
      const className = session.classes.name;
      const gradeName = session.classes.grades.name;
      const sectionName = session.sections.name;
      
      const classKey = `${session.class_id}-${session.section_id}`;
      const attendanceKey = `${session.class_id}-${session.section_id}-${session.period_id}`;

      const attendanceRecord = attendanceMap.get(attendanceKey);
      const totalStudents = studentCountMap.get(classKey) || 0;

      // Determine status - compare times as strings (HH:MM format)
      let status: 'past' | 'current' | 'upcoming' = 'upcoming';
      const startTime = period.starts_at.slice(0, 5);
      const endTime = period.ends_at.slice(0, 5);
      
      if (currentTime >= endTime) {
        status = 'past';
      } else if (currentTime >= startTime && currentTime < endTime) {
        status = 'current';
      }

      return {
        id: session.id,
        period_number: period.period_number,
        period_name: period.name,
        start_time: startTime,
        end_time: endTime,
        subject: `${gradeName} - ${sectionName}`,
        grade: className,
        section: sectionName,
        room: null,
        session_id: attendanceRecord?.id || null,
        attendance_taken: !!attendanceRecord,
        present_count: attendanceRecord?.present_count || 0,
        absent_count: (attendanceRecord?.expected_count || 0) - (attendanceRecord?.present_count || 0),
        late_count: 0,
        total_students: totalStudents,
        status,
      };
    });

    // Calculate stats (in-memory)
    // Track unique class-sections to avoid counting same students multiple times
    const uniqueClassSections = new Set<string>();
    let totalStudents = 0;
    let studentsMarked = 0;

    schedule.forEach((cls: any) => {
      // Use the original session data to get class_id and section_id
      const session = sessions.find((s: any) => s.id === cls.id);
      if (session) {
        const classKey = `${session.class_id}-${session.section_id}`;
        
        // Only count students once per class-section
        if (!uniqueClassSections.has(classKey)) {
          uniqueClassSections.add(classKey);
          totalStudents += cls.total_students;
          console.log(`  📊 Counting ${cls.grade}-${cls.section}: ${cls.total_students} students`);
        }
      }
      
      if (cls.attendance_taken) {
        studentsMarked += cls.present_count + cls.absent_count + cls.late_count;
      }
    });

    console.log('📈 Final stats:', {
      totalClasses: schedule.length,
      uniqueClassSections: uniqueClassSections.size,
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
