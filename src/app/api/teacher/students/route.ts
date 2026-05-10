import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { NextRequest, NextResponse } from 'next/server';
import type { UserRole } from '@/types/role.types';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LEADERSHIP = ['admin', 'principal', 'vice_principal'] as const;

export async function GET(request: NextRequest) {
  try {
    const authClient = await createClient();
    const supabase = createServiceClient();
    const { data: { user } } = await authClient.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, school_id, active_role, profile_roles(role)')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const metadataRole =
      (user.user_metadata?.role as UserRole | undefined) ||
      (user.app_metadata?.role as UserRole | undefined);

    const grantedRoles = Array.from(
      new Set([
        ...(profile.active_role ? [profile.active_role as UserRole] : []),
        ...((profile.profile_roles || []).map((r: any) => r.role as UserRole)),
        ...(metadataRole ? [metadataRole] : []),
      ])
    );

    const allowed = new Set(['teacher', 'yard_supervisor', ...LEADERSHIP]);
    if (!grantedRoles.some((r) => allowed.has(r))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const isLeadership = grantedRoles.some((r) => (LEADERSHIP as readonly string[]).includes(r));
    const searchParams = request.nextUrl.searchParams;
    const requestedTeacherId = searchParams.get('teacher_id');
    const classId = searchParams.get('class_id');
    const sectionId = searchParams.get('section_id');
    const search = searchParams.get('search');

    let teacherProfileId: string | null = isLeadership ? null : profile.id;
    if (isLeadership && requestedTeacherId && UUID_RE.test(requestedTeacherId)) {
      const { data: target } = await supabase
        .from('profiles')
        .select('id')
        .or(`id.eq.${requestedTeacherId},auth_user_id.eq.${requestedTeacherId}`)
        .eq('school_id', profile.school_id)
        .maybeSingle();
      teacherProfileId = target?.id ?? null;
    }

    let query = supabase
      .from('students')
      .select(`
        id, school_id, student_number, full_name_ar, full_name_en,
        grade_id, class_id, section_id, is_active,
        grades(name), classes(name), sections(name)
      `)
      .eq('school_id', profile.school_id)
      .eq('is_active', true);

    // For non-leadership teachers, restrict to (class_id, section_id) pairs found
    // in their teacher_schedules. Leadership without a teacher_id sees school-wide.
    if (!isLeadership || teacherProfileId) {
      const tid = !isLeadership ? profile.id : teacherProfileId;
      const { data: schedules } = await supabase
        .from('teacher_schedules')
        .select('class_id, section_id')
        .eq('teacher_profile_id', tid!)
        .eq('school_id', profile.school_id)
        .eq('is_active', true);

      const schedulePairs = Array.from(
        new Map(
          (schedules || [])
            .filter((s: any) => s.class_id && s.section_id)
            .map((s: any) => [`${s.class_id}:${s.section_id}`, s])
        ).values()
      ) as Array<{ class_id: string; section_id: string }>;

      if (schedulePairs.length === 0) {
        return NextResponse.json({ data: [] });
      }

      const pairFilter = schedulePairs
        .map((s) => `and(class_id.eq.${s.class_id},section_id.eq.${s.section_id})`)
        .join(',');

      query = query.or(pairFilter);
    }

    if (classId && UUID_RE.test(classId)) query = query.eq('class_id', classId);
    if (sectionId && UUID_RE.test(sectionId)) query = query.eq('section_id', sectionId);

    if (search) {
      const safe = String(search).replace(/[,()*]/g, '').slice(0, 80);
      if (safe) {
        query = query.or(
          `full_name_ar.ilike.%${safe}%,full_name_en.ilike.%${safe}%,student_number.ilike.%${safe}%`
        );
      }
    }

    const { data: students, error } = await query.order('full_name_ar', { ascending: true });

    if (error) {
      console.error('Students fetch error:', error);
      return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
    }

    const normalized = (students || []).map((student: any) => ({
      ...student,
      grade: student.grades?.name ?? student.classes?.name ?? null,
      section: student.sections?.name ?? null,
      student_id_number: student.student_number,
      risk_score: student.risk_score ?? 0,
    }));

    return NextResponse.json({ data: normalized });
  } catch (error) {
    console.error('Teacher students API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
