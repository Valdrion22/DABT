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

    // Whitelist editable fields. Never spread `body` into update — that lets clients
    // change school_id, created_by, form_version, etc.
    const TEXT_FIELDS = [
      'form_version', 'form_title_en', 'form_title_ar',
      'purpose_en', 'purpose_ar',
      'data_categories_en', 'data_categories_ar',
      'retention_period_en', 'retention_period_ar',
      'guardian_rights_en', 'guardian_rights_ar',
      'data_controller_name_en', 'data_controller_name_ar',
      'data_controller_email', 'data_controller_phone',
    ] as const;
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const field of TEXT_FIELDS) {
      if (typeof body?.[field] === 'string') updates[field] = body[field];
    }
    if (Array.isArray(body?.requires_consent)) updates.requires_consent = body.requires_consent;
    if (Array.isArray(body?.legitimate_interest)) updates.legitimate_interest = body.legitimate_interest;
    if (typeof body?.is_active === 'boolean') updates.is_active = body.is_active;
    if (typeof body?.is_current === 'boolean') updates.is_current = body.is_current;

    // If setting as current, unset other current forms
    if (updates.is_current === true) {
      await supabase
        .from('consent_forms')
        .update({ is_current: false })
        .eq('school_id', profile.school_id)
        .eq('is_current', true)
        .neq('id', id);
    }

    const { data: form, error: updateError } = await supabase
      .from('consent_forms')
      .update(updates)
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
