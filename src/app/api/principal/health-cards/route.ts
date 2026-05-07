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
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !hasAllowedRole(userData.role, LEADERSHIP_ROLES)) {
      return forbidden();
    }

    // Verify student belongs to same school
    const { data: student } = await supabase
      .from('students')
      .select('school_id')
      .eq('id', body.student_id)
      .single();

    if (!student || student.school_id !== userData.school_id) {
      return notFound('Student not found in your school');
    }

    // Create health card
    const { data: healthCard, error } = await supabase
      .from('health_cards')
      .insert({
        ...body,
        school_id: userData.school_id,
        issued_by: user.id,
        issued_at: new Date().toISOString()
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
