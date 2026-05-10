import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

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
 * PUT /api/principal/health-cards/[id]
 * Update health card
 */
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient() as any;
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }
    const body = await request.json();
    const healthCardId = (await params).id;

    // Verify user is principal
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Verify health card belongs to same school
    const { data: existingCard } = await supabase
      .from('health_cards')
      .select('school_id')
      .eq('id', healthCardId)
      .single();

    if (!existingCard || existingCard.school_id !== userData.school_id) {
      return NextResponse.json(
        { success: false, error: 'Health card not found' },
        { status: 404 }
      );
    }

    // Whitelist updatable fields. Do NOT spread `body` — that lets a caller change
    // school_id, issued_by, issued_at, student_id, etc.
    const ALLOWED_SEVERITY = new Set(['low', 'medium', 'high', 'critical']);
    const ALLOWED_STATUS = new Set(['active', 'inactive', 'revoked', 'expired']);
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (typeof body?.condition_type === 'string') updates.condition_type = body.condition_type.slice(0, 100);
    if (typeof body?.condition_title === 'string') updates.condition_title = body.condition_title.slice(0, 200);
    if (typeof body?.condition_description === 'string') updates.condition_description = body.condition_description.slice(0, 2000);
    if (ALLOWED_SEVERITY.has(body?.severity)) updates.severity = body.severity;
    if (ALLOWED_STATUS.has(body?.status)) updates.status = body.status;
    if (body?.start_date !== undefined) updates.start_date = body.start_date;
    if (body?.end_date !== undefined) updates.end_date = body.end_date;
    if (body?.expires_at !== undefined) updates.expires_at = body.expires_at;
    if (typeof body?.allow_early_dismissal === 'boolean') updates.allow_early_dismissal = body.allow_early_dismissal;
    if (typeof body?.allow_assembly_entry === 'boolean') updates.allow_assembly_entry = body.allow_assembly_entry;
    if (typeof body?.allow_recess_entry === 'boolean') updates.allow_recess_entry = body.allow_recess_entry;
    if (typeof body?.allow_elevator === 'boolean') updates.allow_elevator = body.allow_elevator;
    if (Number.isFinite(+body?.extra_time_minutes)) updates.extra_time_minutes = Math.max(0, +body.extra_time_minutes);
    if (typeof body?.teacher_visible_note === 'string') updates.teacher_visible_note = body.teacher_visible_note.slice(0, 1000);
    if (typeof body?.internal_notes === 'string') updates.internal_notes = body.internal_notes.slice(0, 4000);

    const { data: healthCard, error } = await supabase
      .from('health_cards')
      .update(updates)
      .eq('id', healthCardId)
      .eq('school_id', userData.school_id)
      .select()
      .single();

    if (error) {
      console.error('Failed to update health card:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to update health card' },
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
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/principal/health-cards/[id]
 * Delete (deactivate) health card
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient() as any;
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }
    const healthCardId = (await params).id;

    // Verify user is principal
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData || !['principal', 'vice_principal', 'admin'].includes(userData.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Verify health card belongs to same school
    const { data: existingCard } = await supabase
      .from('health_cards')
      .select('school_id')
      .eq('id', healthCardId)
      .single();

    if (!existingCard || existingCard.school_id !== userData.school_id) {
      return NextResponse.json(
        { success: false, error: 'Health card not found' },
        { status: 404 }
      );
    }

    // Soft delete via status='revoked' — schema has no `is_active` on health_cards.
    const { error } = await supabase
      .from('health_cards')
      .update({
        status: 'revoked',
        revoked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', healthCardId)
      .eq('school_id', userData.school_id);

    if (error) {
      console.error('Failed to delete health card:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to delete health card' },
        { status: 500 }
      );
    }

    revalidateHealthCardPaths();

    return NextResponse.json({
      success: true,
      message: 'Health card deactivated successfully'
    });

  } catch (error) {


    console.error('API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
