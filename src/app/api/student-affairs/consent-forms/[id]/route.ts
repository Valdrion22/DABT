/**
 * API Route: /api/student-affairs/consent-forms/[id]
 * Purpose: Manage individual consent form
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET - Get a specific consent form
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient();
    const { id } = await params;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: form, error: formError } = await supabase
      .from('consent_forms')
      .select('*')
      .eq('id', id)
      .single();

    if (formError || !form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    return NextResponse.json({ form });
  } catch (error) {

    console.error('Error in GET consent form:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PATCH - Update a consent form
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient();
    const { id } = await params;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id, active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const allowedRoles = ['principal', 'vice_principal', 'student_affairs'];
    if (!allowedRoles.includes(profile.active_role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();

    // If setting as current, unset other current forms
    if (body.is_current) {
      await supabase
        .from('consent_forms')
        .update({ is_current: false })
        .eq('school_id', profile.school_id)
        .eq('is_current', true)
        .neq('id', id);
    }

    const { data: form, error: updateError } = await supabase
      .from('consent_forms')
      .update(body)
      .eq('id', id)
      .eq('school_id', profile.school_id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating consent form:', updateError);
      return NextResponse.json({ error: 'Failed to update consent form' }, { status: 500 });
    }

    return NextResponse.json({ form });
  } catch (error) {

    console.error('Error in PATCH consent form:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE - Delete a consent form (soft delete by setting inactive)
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient();
    const { id } = await params;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id, active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const allowedRoles = ['principal', 'vice_principal'];
    if (!allowedRoles.includes(profile.active_role)) {
      return NextResponse.json({ error: 'Only principals can delete forms' }, { status: 403 });
    }

    // Soft delete by setting inactive
    const { error: deleteError } = await supabase
      .from('consent_forms')
      .update({ is_active: false, is_current: false })
      .eq('id', id)
      .eq('school_id', profile.school_id);

    if (deleteError) {
      console.error('Error deleting consent form:', deleteError);
      return NextResponse.json({ error: 'Failed to delete consent form' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {

    console.error('Error in DELETE consent form:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
