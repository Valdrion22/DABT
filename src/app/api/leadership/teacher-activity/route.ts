import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const schoolId = userData.school_id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayISO = today.toISOString();

    // Get all teachers
    const { data: teachers } = await supabase
      .from('users')
      .select('id, full_name_ar, full_name_en')
      .eq('school_id', schoolId)
      .eq('role', 'teacher')
      .eq('is_active', true);

    if (!teachers) {
      return NextResponse.json({ teachers: [], stats: {} });
    }

    // Get today's scan sessions per teacher
    const { data: sessions } = await supabase
      .from('scan_sessions')
      .select('teacher_id, class_id, total_scans, ended_at')
      .eq('school_id', schoolId)
      .gte('started_at', todayISO);

    // Get teacher classes count
    const { data: classes } = await supabase
      .from('classes')
      .select('teacher_id, id')
      .eq('school_id', schoolId)
      .eq('active', true);

    // Build teacher activity map
    const teacherMap = new Map(teachers.map(t => [t.id, {
      teacher_id: t.id,
      teacher_name_ar: t.full_name_ar,
      teacher_name_en: t.full_name_en || '',
      classes_count: 0,
      scans_today: 0,
      sessions_today: 0,
      completed_sessions: 0,
      status: 'not_started' as 'not_started' | 'in_progress' | 'completed',
    }]));

    // Count classes per teacher
    for (const cls of classes || []) {
      const teacher = teacherMap.get(cls.teacher_id);
      if (teacher) {
        teacher.classes_count++;
      }
    }

    // Count sessions and scans per teacher
    for (const session of sessions || []) {
      const teacher = teacherMap.get(session.teacher_id);
      if (teacher) {
        teacher.sessions_today++;
        teacher.scans_today += session.total_scans || 0;
        if (session.ended_at) {
          teacher.completed_sessions++;
        }
      }
    }

    // Determine status
    for (const teacher of teacherMap.values()) {
      if (teacher.completed_sessions === teacher.classes_count && teacher.classes_count > 0) {
        teacher.status = 'completed';
      } else if (teacher.sessions_today > 0) {
        teacher.status = 'in_progress';
      }
    }

    const teacherList = Array.from(teacherMap.values())
      .filter(t => t.classes_count > 0) // Only teachers with classes
      .sort((a, b) => {
        // Sort: completed last, in_progress first, not_started middle
        const statusOrder = { in_progress: 0, not_started: 1, completed: 2 };
        return statusOrder[a.status] - statusOrder[b.status];
      });

    const stats = {
      totalTeachers: teacherList.length,
      activeToday: teacherList.filter(t => t.sessions_today > 0).length,
      completedAttendance: teacherList.filter(t => t.status === 'completed').length,
      pendingAttendance: teacherList.filter(t => t.status !== 'completed').length,
    };

    return NextResponse.json({
      teachers: teacherList,
      stats,
    });
  } catch (error) {
    console.error('Error fetching teacher activity:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
