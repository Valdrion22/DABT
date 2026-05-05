/**
 * API Route: /api/student-affairs/consent-forms
 * Purpose: Manage guardian consent forms
 * Access: Student Affairs, Principal, Vice Principal
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET - List all consent forms for the school
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user profile to check role and school
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('school_id, role')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Check authorization
    const allowedRoles = ['principal', 'vice_principal', 'student_affairs'];
    if (!allowedRoles.includes(profile.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get consent forms
    const { data: forms, error: formsError } = await supabase
      .from('consent_forms')
      .select('*')
      .eq('school_id', profile.school_id)
      .order('created_at', { ascending: false });

    if (formsError) {
      console.error('Error fetching consent forms:', formsError);
      return NextResponse.json({ error: 'Failed to fetch consent forms' }, { status: 500 });
    }

    return NextResponse.json({ forms });
  } catch (error) {

    console.error('Unexpected error in GET /api/student-affairs/consent-forms:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST - Create a new consent form
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('school_id, role')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Check authorization
    const allowedRoles = ['principal', 'vice_principal', 'student_affairs'];
    if (!allowedRoles.includes(profile.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Parse request body
    const body = await request.json();

    // Validate required fields
    const requiredFields = [
      'form_version',
      'form_title_en',
      'form_title_ar',
      'purpose_en',
      'purpose_ar',
      'data_categories_en',
      'data_categories_ar',
      'retention_period_en',
      'retention_period_ar',
      'guardian_rights_en',
      'guardian_rights_ar',
      'data_controller_name_en',
      'data_controller_name_ar',
      'data_controller_email',
      'data_controller_phone',
    ];

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // If setting as current, unset other current forms
    if (body.is_current) {
      await supabase
        .from('consent_forms')
        .update({ is_current: false })
        .eq('school_id', profile.school_id)
        .eq('is_current', true);
    }

    // Create consent form
    const { data: form, error: createError } = await supabase
      .from('consent_forms')
      .insert({
        school_id: profile.school_id,
        form_version: body.form_version,
        form_title_en: body.form_title_en,
        form_title_ar: body.form_title_ar,
        purpose_en: body.purpose_en,
        purpose_ar: body.purpose_ar,
        data_categories_en: body.data_categories_en,
        data_categories_ar: body.data_categories_ar,
        retention_period_en: body.retention_period_en,
        retention_period_ar: body.retention_period_ar,
        guardian_rights_en: body.guardian_rights_en,
        guardian_rights_ar: body.guardian_rights_ar,
        data_controller_name_en: body.data_controller_name_en,
        data_controller_name_ar: body.data_controller_name_ar,
        data_controller_email: body.data_controller_email,
        data_controller_phone: body.data_controller_phone,
        requires_consent: body.requires_consent || [],
        legitimate_interest: body.legitimate_interest || [],
        is_active: body.is_active ?? true,
        is_current: body.is_current ?? false,
        created_by: user.id,
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating consent form:', createError);
      return NextResponse.json({ error: 'Failed to create consent form' }, { status: 500 });
    }

    return NextResponse.json({ form }, { status: 201 });
  } catch (error) {

    console.error('Unexpected error in POST /api/student-affairs/consent-forms:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
