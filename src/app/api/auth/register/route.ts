/**
 * Teacher Registration API Route
 *
 * Username-first registration:
 * - `username` + `password` are required.
 * - `email` is optional. When omitted, a synthetic placeholder
 *   (`<username>@dabt.local`) is stored in auth.users so Supabase Auth's
 *   email requirement is satisfied. The user can later attach a real email
 *   from their profile, which triggers Supabase's built-in email-change
 *   confirmation (the code is sent to the new real address, never to the
 *   placeholder).
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';
import { isPasswordPwned } from '@/lib/auth/hibp';
import {
  buildPlaceholderEmail,
  isValidUsername,
  normalizeUsername,
  PLACEHOLDER_EMAIL_DOMAIN,
} from '@/lib/auth/identity';

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const ALLOWED_REGISTRATION_ROLES = ['admin', 'principal', 'assistant_principal', 'vice_principal'] as const;

export async function POST(request: NextRequest) {
  try {
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json({ error: 'CSRF validation failed', details: csrfCheck.reason }, { status: 403 });
    }

    const supabase = await createClient();
    const {
      data: { user: actor },
    } = await supabase.auth.getUser();

    if (!actor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: actorData } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', actor.id)
      .single();

    if (!actorData || !ALLOWED_REGISTRATION_ROLES.includes(actorData.role as (typeof ALLOWED_REGISTRATION_ROLES)[number])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const supabaseAdmin = createServiceClient();

    const body = await request.json();
    const {
      username: rawUsername,
      email: rawEmail,
      password,
      fullNameAr,
      fullNameEn,
      phone,
      schoolId,
      preferredLanguage = 'ar',
    } = body;

    if (!rawUsername || !password || !fullNameAr || !fullNameEn || !schoolId) {
      return NextResponse.json(
        { error: 'Missing required fields: username, password, fullNameAr, fullNameEn, schoolId' },
        { status: 400 }
      );
    }

    const username = normalizeUsername(String(rawUsername));
    if (!isValidUsername(username)) {
      return NextResponse.json(
        { error: 'Username must be 3–50 chars, lowercase letters, digits, dot or underscore.' },
        { status: 400 }
      );
    }

    let email: string | null = null;
    if (rawEmail) {
      const trimmed = String(rawEmail).trim().toLowerCase();
      if (!EMAIL_REGEX.test(trimmed)) {
        return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
      }
      if (trimmed.endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`)) {
        return NextResponse.json(
          { error: `Email cannot use the reserved domain @${PLACEHOLDER_EMAIL_DOMAIN}` },
          { status: 400 }
        );
      }
      email = trimmed;
    }

    if (typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    const pwned = await isPasswordPwned(password);
    if (pwned.pwned) {
      return NextResponse.json(
        {
          error: 'This password has appeared in a known data breach. Choose a different one.',
          breachCount: pwned.count,
        },
        { status: 400 }
      );
    }

    const { data: school, error: schoolError } = await supabaseAdmin
      .from('schools')
      .select('id, name_ar, name_en, is_active')
      .eq('id', schoolId)
      .single() as {
        data: { id: string; name_ar: string; name_en: string; is_active: boolean } | null;
        error: any;
      };

    if (schoolError || !school) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }
    if (!school.is_active) {
      return NextResponse.json({ error: 'School is not active' }, { status: 400 });
    }

    if (actorData.role !== 'admin' && actorData.school_id !== schoolId) {
      return NextResponse.json({ error: 'Cannot register users for another school' }, { status: 403 });
    }

    // Username uniqueness (DB also has UNIQUE constraint as a backstop)
    const { data: existingUsername } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (existingUsername) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
    }

    if (email) {
      const { data: existingEmail } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (existingEmail) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
      }
    }

    const authEmail = email ?? buildPlaceholderEmail(username);

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: authEmail,
      password,
      email_confirm: true,
      user_metadata: {
        username,
        role: 'teacher',
        school_id: schoolId,
        schoolId,
        full_name_ar: fullNameAr,
        fullNameAr,
        full_name_en: fullNameEn,
        fullNameEn,
        school_name_ar: school.name_ar,
        schoolNameAr: school.name_ar,
        school_name_en: school.name_en,
        schoolNameEn: school.name_en,
        phone: phone || null,
        preferred_language: preferredLanguage,
      },
      app_metadata: {
        username,
        role: 'teacher',
        school_id: schoolId,
        schoolId,
      },
    });

    if (authError || !authData.user) {
      console.error('Auth creation error:', authError);
      return NextResponse.json(
        { error: authError?.message || 'Failed to create auth user' },
        { status: 500 }
      );
    }

    const { error: dbError } = await supabaseAdmin
      .from('users')
      .insert({
        id: authData.user.id,
        school_id: schoolId,
        role: 'teacher',
        person_id: null,
        username,
        email: authEmail,
        full_name_ar: fullNameAr,
        full_name_en: fullNameEn,
        phone: phone || null,
        preferred_language: preferredLanguage,
        is_active: true,
      } as any);

    if (dbError) {
      console.error('Database insert error:', dbError);
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return NextResponse.json({ error: 'Failed to create user record' }, { status: 500 });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Registration successful',
        user: {
          id: authData.user.id,
          username,
          email: email,
          hasRealEmail: Boolean(email),
          fullNameAr,
          fullNameEn,
          role: 'teacher',
          schoolId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
