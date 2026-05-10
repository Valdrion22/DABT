import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import { LEADERSHIP_ROLES, hasAllowedRole } from '@/lib/auth/role-groups';
import { forbidden, internalServerError, notFound, unauthorized } from '@/lib/api/http-response';

function revalidateHealthCardPaths() {
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/student-affairs');
  revalidatePath('/dashboard/student-affairs/health-cards');
  revalidatePath('/dashboard/student-affairs/profile');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/health-cards');
  revalidatePath('/dashboard/teacher');
  revalidatePath('/dashboard');
}

/**
 * GET /api/principal/health-cards
 * List all health cards for school
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient() as any;
    
    // Verify user is principal
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return unauthorized();
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !hasAllowedRole(userData.role, LEADERSHIP_ROLES)) {
      return forbidden();
    }

    // Fetch health cards with student info
    const { data: healthCards, error } = await supabase
      .from('health_cards')
      .select(`
        *,
        students (
          id,
          full_name_en,
          full_name_ar,
          grade,
          section,
          student_id_number
        )
      `)
      .eq('school_id', userData.school_id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch health cards:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch health cards' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      healthCards: healthCards || []
    });

  } catch (error) {


    console.error('API Error:', error);
    return internalServerError(error instanceof Error ? error.message : undefined);
  }
}

/**
 * POST /api/principal/health-cards
 * Create new health card
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient() as any;
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return forbidden(csrfCheck.reason);
    }

    const body = await request.json();

    // Verify user is principal
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return unauthorized();
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('id, role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !hasAllowedRole(userData.role, LEADERSHIP_ROLES)) {
      return forbidden();
    }

    // Whitelist client-provided fields. Never spread `body` directly — that lets the
    // caller set issued_by, school_id, issued_at, status='revoked', etc.
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (typeof body?.student_id !== 'string' || !UUID_RE.test(body.student_id)) {
      return NextResponse.json({ success: false, error: 'Invalid student_id' }, { status: 400 });
    }
    if (typeof body?.condition_type !== 'string' || !body.condition_type.trim()) {
      return NextResponse.json({ success: false, error: 'condition_type required' }, { status: 400 });
    }
    const ALLOWED_SEVERITY = new Set(['low', 'medium', 'high', 'critical']);
    const severity = ALLOWED_SEVERITY.has(body.severity) ? body.severity : 'medium';

    // Verify student belongs to same school
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', body.student_id)
      .single();

    if (!student || student.school_id !== userData.school_id) {
      return notFound('Student not found in your school');
    }

    // health_cards.issued_by FK -> profiles(id), NOT auth.users(id). Use the profile id.
    const { data: healthCard, error } = await supabase
      .from('health_cards')
      .insert({
        student_id: body.student_id,
        condition_type: String(body.condition_type).slice(0, 100),
        condition_title: body.condition_title ? String(body.condition_title).slice(0, 200) : null,
        condition_description: body.condition_description ? String(body.condition_description).slice(0, 2000) : null,
        severity,
        start_date: body.start_date ?? undefined,
        end_date: body.end_date ?? null,
        expires_at: body.expires_at ?? null,
        allow_early_dismissal: !!body.allow_early_dismissal,
        allow_assembly_entry: !!body.allow_assembly_entry,
        allow_recess_entry: !!body.allow_recess_entry,
        allow_elevator: !!body.allow_elevator,
        extra_time_minutes: Math.max(0, Number.isFinite(+body.extra_time_minutes) ? +body.extra_time_minutes : 0),
        teacher_visible_note: body.teacher_visible_note ? String(body.teacher_visible_note).slice(0, 1000) : null,
        internal_notes: body.internal_notes ? String(body.internal_notes).slice(0, 4000) : null,
        school_id: userData.school_id,
        issued_by: userData.id,
        issued_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to create health card:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create health card' },
        { status: 500 }
      );
    }

    revalidateHealthCardPaths();

    return NextResponse.json({
      success: true,
      healthCard
    });

  } catch (error) {


    console.error('API Error:', error);
    return internalServerError(error instanceof Error ? error.message : undefined);
  }
}
