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

    // Update health card
    const { data: healthCard, error } = await supabase
      .from('health_cards')
      .update({
        ...body,
        updated_at: new Date().toISOString()
      })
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

    // Soft delete by deactivating
    const { error } = await supabase
      .from('health_cards')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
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
