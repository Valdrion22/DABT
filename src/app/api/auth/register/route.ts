/**
 * Teacher Registration API Route
 * 
 * Handles teacher self-registration:
 * 1. Creates user in Supabase Auth
 * 2. Creates corresponding record in users table
 * 3. Sets user metadata for instant access
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Use service role key for admin operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      email,
      password,
      fullNameAr,
      fullNameEn,
      phone,
      schoolId,
      preferredLanguage = 'ar'
    } = body;

    // Validation
    if (!email || !password || !fullNameAr || !fullNameEn || !schoolId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength (min 8 chars)
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Verify school exists and is active
    const { data: school, error: schoolError } = await supabaseAdmin
      .from('schools')
      .select('id, name_ar, name_en, is_active')
      .eq('id', schoolId)
      .single();

    if (schoolError || !school) {
      return NextResponse.json(
        { error: 'School not found' },
        { status: 404 }
      );
    }

    if (!school.is_active) {
      return NextResponse.json(
        { error: 'School is not active' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create user in Supabase Auth with metadata
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email for teachers
      user_metadata: {
        role: 'teacher',
        school_id: schoolId,
        schoolId: schoolId, // Duplicate for compatibility
        full_name_ar: fullNameAr,
        fullNameAr: fullNameAr,
        full_name_en: fullNameEn,
        fullNameEn: fullNameEn,
        school_name_ar: school.name_ar,
        schoolNameAr: school.name_ar,
        school_name_en: school.name_en,
        schoolNameEn: school.name_en,
        phone: phone || null,
        preferred_language: preferredLanguage
      },
      app_metadata: {
        role: 'teacher',
        school_id: schoolId,
        schoolId: schoolId
      }
    });

    if (authError) {
      console.error('Auth creation error:', authError);
      return NextResponse.json(
        { error: authError.message || 'Failed to create auth user' },
        { status: 500 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      );
    }

    // Create user record in users table
    // For teachers, person_id is the same as auth user id (UUID)
    const { error: dbError } = await supabaseAdmin
      .from('users')
      .insert({
        id: authData.user.id,
        school_id: schoolId,
        role: 'teacher',
        person_id: null, // Teachers don't need person_id initially
        email: email,
        full_name_ar: fullNameAr,
        full_name_en: fullNameEn,
        phone: phone || null,
        preferred_language: preferredLanguage,
        is_active: true,
        is_locked: false,
        failed_login_attempts: 0
      });

    if (dbError) {
      console.error('Database insert error:', dbError);
      
      // Rollback: Delete auth user if database insert fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      
      return NextResponse.json(
        { error: 'Failed to create user record' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      user: {
        id: authData.user.id,
        email: authData.user.email,
        fullNameAr,
        fullNameEn,
        role: 'teacher',
        schoolId
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
