/**
 * OPTIMIZED Teacher Schedule API
 * 
 * Replaces N+1 query pattern with single efficient query
 * Reduces database requests from 2N+1 to 3 total queries
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import type { User } from '@supabase/supabase-js';

interface ProfileForSchedule {
  id: string;
  school_id: string | null;
  active_role: string | null;
}

async function resolveProfileForAuthUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: User
): Promise<{ data: ProfileForSchedule | null; errorMessage?: string }> {
  const select = 'id, school_id, active_role';

  const byAuthId = await supabase
    .from('profiles')
    .select(select)
    .eq('auth_user_id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (byAuthId.data) {
    return { data: byAuthId.data as ProfileForSchedule };
  }

  const email = user.email?.trim().toLowerCase();
  if (!email) {
    return { data: null, errorMessage: byAuthId.error?.message };
  }

  const byEmail = await supabase
    .from('profiles')
    .select(select)
    .eq('email', email)
    .eq('is_active', true)
    .maybeSingle();

  return {
    data: (byEmail.data as ProfileForSchedule | null) ?? null,
    errorMessage: byEmail.error?.message ?? byAuthId.error?.message,
  };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const requestedTeacherId = searchParams.get('teacherId');

    // Validate UUID format BEFORE using value in any query — prevents PostgREST `.or()` injection.
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!requestedTeacherId || !UUID_RE.test(requestedTeacherId)) {
      return NextResponse.json(
        { error: 'Valid teacher ID required' },
        { status: 400 }
      );
    }

    const authClient = await createClient();
    const supabase = createServiceClient();

    const { data: { user } } = await authClient.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData, errorMessage } = await resolveProfileForAuthUser(supabase, user);

    if (!userData) {
      console.warn('[teacher/schedule] No profile for auth user', {
        authUserId: user.id,
        email: user.email,
        error: errorMessage,
      });
      return NextResponse.json(
        { error: 'Profile not linked to this login. Check profiles.auth_user_id or profiles.email.' },
        { status: 409 }
      );
    }

    const schoolId = userData.school_id;
    if (!schoolId) {
      return NextResponse.json({ error: 'School ID not found' }, { status: 400 });
    }

    const isLeadership = ['admin', 'principal', 'vice_principal'].includes(String(userData.active_role));

    // teacher_schedules.teacher_profile_id references profiles.id, not auth.users.id.
    // Frontend may pass either the auth UUID or the profile UUID. Resolve to profile.id.
    let teacherId: string;
    if (!isLeadership) {
      if (requestedTeacherId !== user.id && requestedTeacherId !== userData.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      teacherId = userData.id;
    } else {
      // Safe to interpolate now — UUID format already validated above.
      const { data: targetProfile } = await supabase
        .from('profiles')
        .select('id')
        .or(`id.eq.${requestedTeacherId},auth_user_id.eq.${requestedTeacherId}`)
        .eq('school_id', schoolId)
        .maybeSingle();
      if (!targetProfile) {
        return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
      }
      teacherId = targetProfile.id;
    }

    const omanNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Muscat' }));
    const dayOfWeek = omanNow.getDay();
    const todayStr = [
      omanNow.getFullYear(),
      String(omanNow.getMonth() + 1).padStart(2, '0'),
      String(omanNow.getDate()).padStart(2, '0'),
    ].join('-');

    // QUERY 1: Get teacher's schedules with periods (ONE query with JOIN)
    const { data: sessions, error: sessionsError } = await supabase
      .from('teacher_schedules')
      .select(`
        id,
        day_of_week,
        period_id,
        class_id,
        section_id,
        periods!inner (
          period_number,
          name,
          starts_at,
          ends_at,
          day_templates!inner (
            day_of_week
          )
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

    const todaysSessions = (sessions || []).filter((session: any) => {
      if (session.day_of_week !== null && session.day_of_week !== undefined) {
        return session.day_of_week === dayOfWeek;
      }

      const templateDay = session.periods?.day_templates?.day_of_week;
      return templateDay === null || templateDay === undefined || templateDay === dayOfWeek;
    });

    if (todaysSessions.length === 0) {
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

    // QUERY 3: Get student counts using database aggregation (OPTIMIZED)
    // Use RPC function for server-side aggregation instead of fetching all rows
    const teacherClassSectionPairs: Array<{ classId: string; sectionId: string }> = Array.from(
      new Map(todaysSessions.map((s: any) => [`${s.class_id}|${s.section_id}`, { classId: s.class_id as string, sectionId: s.section_id as string }])).values()
    );

    console.log('📚 Teacher class-sections:', teacherClassSectionPairs);

    // Build student count map using aggregation
    const studentCountMap = new Map<string, number>();
    
    if (teacherClassSectionPairs.length > 0) {
      // Use PostgreSQL aggregation for better performance
      const classIds = [...new Set(teacherClassSectionPairs.map(p => p.classId))];
      const sectionIds = [...new Set(teacherClassSectionPairs.map(p => p.sectionId))];
      
      // Fetch aggregated counts in a single query
      const { data: counts, error: countsError } = await supabase
        .rpc('get_student_counts_by_class_section', {
          p_school_id: schoolId,
          p_class_ids: classIds,
          p_section_ids: sectionIds
        });

      if (countsError) {
        console.warn('⚠️ RPC function not available, falling back to client-side aggregation:', countsError.message);
        
        // Fallback: Use optimized query with IN clauses instead of OR
        const { data: students, error: studentsError } = await supabase
          .from('students')
          .select('class_id, section_id')
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .in('class_id', classIds)
          .in('section_id', sectionIds);

        if (studentsError) {
          console.error('Error fetching students:', studentsError);
        } else {
          console.log('✅ Students fetched:', students?.length, 'students (fallback mode)');
          
          // Build count map client-side
          (students || []).forEach((s: any) => {
            const key = `${s.class_id}-${s.section_id}`;
            studentCountMap.set(key, (studentCountMap.get(key) || 0) + 1);
          });
        }
      } else {
        // Use aggregated results from RPC
        console.log('✅ Student counts from RPC:', counts?.length, 'class-sections');
        (counts || []).forEach((c: any) => {
          const key = `${c.class_id}-${c.section_id}`;
          studentCountMap.set(key, c.student_count);
        });
      }
    }

    // Build attendance lookup map (in-memory, no additional DB calls)
    const attendanceMap = new Map<string, any>();
    (attendance || []).forEach((a: any) => {
      const key = `${a.class_id}-${a.section_id}-${a.period_id}`;
      attendanceMap.set(key, a);
    });

    // Build schedule with attendance data (no additional queries)
    const currentTime = omanNow.toTimeString().slice(0, 5); // HH:MM

    const schedule = todaysSessions.map((session: any) => {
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
      const session = todaysSessions.find((s: any) => s.id === cls.id);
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
