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
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const schoolId = userData.school_id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayISO = today.toISOString();

    // Get all students
    const { data: students } = await supabase
      .from('students')
      .select('id, full_name_ar, full_name_en, grade, section')
      .eq('school_id', schoolId)
      .eq('is_active', true);

    // Get today's attendance logs
    const { data: logs } = await supabase
      .from('attendance_records')
      .select('student_id, status')
      .eq('school_id', schoolId)
      .gte('scanned_at', todayISO);

    // Build attendance map
    const attendanceMap = new Map<number, string>();
    for (const log of logs || []) {
      if (!attendanceMap.has(log.student_id)) {
        attendanceMap.set(log.student_id, log.status || 'absent');
      }
    }

    // Group by class
    const classMap = new Map<string, {
      grade: string;
      section: string;
      total: number;
      present: number;
      absent: number;
      late: number;
    }>();

    for (const student of students || []) {
      const key = `${student.grade}-${student.section}`;
      if (!classMap.has(key)) {
        classMap.set(key, {
          grade: student.grade,
          section: student.section,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
        });
      }

      const cls = classMap.get(key)!;
      cls.total++;

      const status = attendanceMap.get(student.id) || 'absent';
      if (status === 'present') cls.present++;
      else if (status === 'late') cls.late++;
      else cls.absent++;
    }

    // Find classes with high absence rate (>20%)
    const classes = Array.from(classMap.values())
      .map(cls => ({
        ...cls,
        absence_rate: cls.total > 0 ? Math.round((cls.absent / cls.total) * 100) : 0,
      }))
      .filter(cls => cls.absence_rate > 20)
      .sort((a, b) => b.absence_rate - a.absence_rate);

    // Find students close to late threshold
    const lateCountMap = new Map<number, number>();
    for (const log of logs || []) {
      if (log.status === 'late') {
        lateCountMap.set(log.student_id, (lateCountMap.get(log.student_id) || 0) + 1);
      }
    }

    const lateStudents = (students || [])
      .map(student => ({
        id: student.id,
        full_name_ar: student.full_name_ar,
        full_name_en: student.full_name_en || '',
        grade: student.grade,
        section: student.section,
        late_count_today: lateCountMap.get(student.id) || 0,
      }))
      .filter(s => s.late_count_today >= 2)
      .sort((a, b) => b.late_count_today - a.late_count_today);

    const stats = {
      totalClasses: classMap.size,
      highAbsenceClasses: classes.length,
      studentsCloseToThreshold: lateStudents.length,
    };

    return NextResponse.json({
      classes,
      lateStudents,
      stats,
    });
  } catch (error) {
    console.error('Error fetching attendance intelligence:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
