/**
 * API Route: /api/consent/submit
 * Purpose: Submit guardian consent (online or paper record)
 * Public endpoint - accessible without authentication for online submissions
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// Vercel timeout configuration
export const maxDuration = 10; // 10 seconds max
export const dynamic = 'force-dynamic';

/**
 * POST - Submit guardian consent
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 9000); // 9s internal timeout
    });

    const processRequest = async () => {
      const supabase = await createClient();
      const body = await request.json();

      // Validate required fields
      const requiredFields = [
        'consent_form_id',
        'student_id',
        'school_id',
        'guardian_full_name_ar', // الاسم بالعربية مطلوب / Arabic name required
        'guardian_relationship',
        'guardian_phone',
        'consent_given',
        'consent_method',
      ];

      for (const field of requiredFields) {
        if (body[field] === undefined || body[field] === null) {
          return NextResponse.json(
            { error: `Missing required field: ${field}`, error_ar: `حقل مطلوب مفقود: ${field}` },
            { status: 400 }
          );
        }
      }

      // Verify consent form exists and is active
      const { data: form, error: formError } = await supabase
        .from('consent_forms')
        .select('*')
        .eq('id', body.consent_form_id)
        .eq('is_active', true)
        .single();

      if (formError || !form) {
        return NextResponse.json(
          { error: 'Invalid or inactive consent form' },
          { status: 400 }
        );
      }

      // Verify student exists
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id, school_id')
        .eq('id', body.student_id)
        .eq('school_id', body.school_id)
        .single();

      if (studentError || !student) {
        return NextResponse.json(
          { error: 'Student not found' },
          { status: 404 }
        );
      }

      // Get IP address and user agent for online submissions
      const ipAddress = request.headers.get('x-forwarded-for') || 
                       request.headers.get('x-real-ip') || 
                       'unknown';
      const userAgent = request.headers.get('user-agent') || 'unknown';

      // Create consent record
      const { data: consent, error: consentError } = await supabase
        .from('guardian_consents')
        .insert({
          school_id: body.school_id,
          student_id: body.student_id,
          consent_form_id: body.consent_form_id,
          guardian_full_name_ar: body.guardian_full_name_ar, // الاسم بالعربية
          guardian_full_name_en: body.guardian_full_name_en || null, // الاسم بالإنجليزية (اختياري)
          guardian_relationship: body.guardian_relationship,
          guardian_email: body.guardian_email || null,
          guardian_phone: body.guardian_phone,
          guardian_national_id: body.guardian_national_id || null, // الرقم المدني
          guardian_civil_id: body.guardian_civil_id || null, // البطاقة المدنية
          consent_given: body.consent_given,
          consent_method: body.consent_method,
          consent_language: body.consent_language || 'ar', // اللغة المستخدمة
          consent_data_processing: body.consent_data_processing ?? false,
          consent_photo_video: body.consent_photo_video ?? false,
          consent_medical_info: body.consent_medical_info ?? false,
          consent_third_party_sharing: body.consent_third_party_sharing ?? false,
          consent_marketing: body.consent_marketing ?? false,
          consent_emergency_contact: body.consent_emergency_contact ?? true, // الاتصال في الطوارئ
          signature_data: body.signature_data || null,
          signature_ip_address: body.consent_method === 'online' ? ipAddress : null,
          signature_user_agent: body.consent_method === 'online' ? userAgent : null,
        })
        .select()
        .single();

      if (consentError) {
        console.error('Error creating consent record:', consentError);
        return NextResponse.json(
          { error: 'Failed to submit consent' },
          { status: 500 }
        );
      }

      // Send confirmation email if email provided
      if (body.guardian_email && body.consent_given) {
        // TODO: Implement email notification
        // await sendConsentConfirmationEmail(body.guardian_email, consent);
      }

      return NextResponse.json({
        success: true,
        consent: {
          id: consent.id,
          submission_reference: consent.submission_reference,
          consent_date: consent.consent_date,
        },
        message: 'Consent submitted successfully',
      }, { status: 201 });
    };

    return await Promise.race([processRequest(), timeoutPromise]) as NextResponse;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[consent/submit] Error after ${duration}ms:`, error);
    
    if (error instanceof Error && error.message === 'Request timeout') {
      return NextResponse.json(
        { error: 'Request took too long. Please try again.' },
        { status: 504 },
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
