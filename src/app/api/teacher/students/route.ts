import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role, person_id')
      .eq('id', user.id)
      .single();

    if (!userData || !['teacher', 'admin', 'principal', 'assistant_principal', 'vice_principal'].includes(userData.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const teacherId = searchParams.get('teacher_id');
    const classId = searchParams.get('class_id');
    const search = searchParams.get('search');
    const isLeadership = ['admin', 'principal', 'assistant_principal', 'vice_principal'].includes(userData.role);
    const effectiveTeacherId = isLeadership ? teacherId : user.id;

    let query = supabase
      .from('students')
      .select('id, person_id, full_name_ar, full_name_en, grade, section, class_id, card_token, student_id_number')
      .eq('school_id', userData.school_id)
      .eq('is_active', true);

    // Filter by teacher's classes
    if (effectiveTeacherId) {
      const { data: teacherClasses } = await supabase
        .from('classes')
        .select('id')
        .eq('school_id', userData.school_id)
        .eq('teacher_id', effectiveTeacherId)
        .eq('active', true);

      if (teacherClasses && teacherClasses.length > 0) {
        const classIds = teacherClasses.map(c => c.id);
        query = query.in('class_id', classIds);
      } else {
        // Teacher has no classes
        return NextResponse.json({ data: [] });
      }
    }

    // Filter by specific class
    if (classId) {
      // Ensure the class belongs to teacher scope for non-leadership users.
      if (!isLeadership && effectiveTeacherId) {
        const { data: classCheck } = await supabase
          .from('classes')
          .select('id')
          .eq('id', classId)
          .eq('school_id', userData.school_id)
          .eq('teacher_id', effectiveTeacherId)
          .maybeSingle();

        if (!classCheck) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
      }
      query = query.eq('class_id', classId);
    }

    // Search filter
    if (search) {
      query = query.or(`full_name_ar.ilike.%${search}%,full_name_en.ilike.%${search}%`);
    }

    query = query.order('full_name_ar', { ascending: true });

    const { data: students, error } = await query;

    if (error) {
      console.error('Students fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
    }

    return NextResponse.json({ data: students || [] });
  } catch (error) {
    console.error('Teacher students API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
