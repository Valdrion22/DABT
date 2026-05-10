import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Generate achievement certificate
 * POST /api/certificates
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user data
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('id, role:active_role, school_id, full_name_en, full_name_ar')
      .eq('auth_user_id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Only principal can issue certificates
    if (userData.role !== 'principal') {
      return NextResponse.json({ error: 'Only principals can issue certificates' }, { status: 403 });
    }

    const body = await request.json();
    const {
      student_id,
      certificate_type,
      title_en,
      title_ar,
      description_en,
      description_ar,
      based_on_incidents,
      valid_until,
      requested_by_guardian,
      guardian_name,
      guardian_phone,
      guardian_email,
    } = body;

    if (!student_id || !certificate_type || !title_en || !title_ar) {
      return NextResponse.json({ 
        error: 'student_id, certificate_type, title_en, and title_ar are required' 
      }, { status: 400 });
    }

    // Get student data
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*')
      .eq('id', student_id)
      .eq('school_id', userData.school_id)
      .single();

    if (studentError || !student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Count incidents if based on behavior
    let incident_count = 0;
    let positive_count = 0;
    let negative_count = 0;

    if (based_on_incidents && based_on_incidents.length > 0) {
      const { data: incidents } = await supabase
        .from('behavior_records')
        .select('behavior_type')
        .in('id', based_on_incidents)

      if (incidents) {
        incident_count = incidents.length;
        positive_count = incidents.filter(i => i.behavior_type === 'positive').length;
        negative_count = incidents.filter(i => i.behavior_type === 'negative').length;
      }
    }

    // Generate QR code data
    const qr_code_data = `CERT:${student_id}:${certificate_type}:${Date.now()}`;

    // Insert certificate
    const { data: certificate, error: insertError } = await supabase
      .from('certificates')
      .insert({
        school_id: userData.school_id,
        student_id,
        certificate_type,
        title: title_en,
        title_ar,
        payload: {
          title_en,
          description_en,
          description_ar,
          based_on_incidents: based_on_incidents || [],
          incident_count,
          positive_count,
          negative_count,
          valid_until,
          requested_by_guardian: requested_by_guardian || false,
          guardian_name,
          guardian_phone,
          guardian_email,
          request_date: requested_by_guardian ? new Date().toISOString() : null,
          qr_code_data,
        },
        issued_by: userData.id,
        issued_at: new Date().toISOString(),
        status: 'issued',
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating certificate:', insertError);
      return NextResponse.json({ error: 'Failed to create certificate' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      certificate,
      message: 'Certificate generated successfully'
    });
  } catch (error) {

    console.error('Error in certificate API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Get certificates
 * GET /api/certificates?student_id=123
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user data
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('id, school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');
    const certificateType = searchParams.get('type');

    let query = supabase
      .from('certificates')
      .select(`
        *,
        students!certificates_student_id_fkey (
          id,
          full_name_en,
          full_name_ar,
          student_id_number,
          grade,
          section,
          photo_url
        ),
        profiles!certificates_issued_by_fkey (
          id,
          full_name_en,
          full_name_ar
        )
      `)
      .eq('school_id', userData.school_id)
      .neq('status', 'revoked')
      .order('issued_at', { ascending: false });

    if (studentId) {
      query = query.eq('student_id', studentId);
    }

    if (certificateType) {
      query = query.eq('certificate_type', certificateType);
    }

    const { data: certificates, error: queryError } = await query;

    if (queryError) {
      console.error('Error fetching certificates:', queryError);
      return NextResponse.json({ error: 'Failed to fetch certificates' }, { status: 500 });
    }

    return NextResponse.json({ certificates });
  } catch (error) {

    console.error('Error in certificate GET API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Update certificate (deactivate)
 * PATCH /api/certificates/:id
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is principal
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (userError || !userData || userData.role !== 'principal') {
      return NextResponse.json({ error: 'Only principals can update certificates' }, { status: 403 });
    }

    const body = await request.json();
    const { certificate_id, is_active } = body;

    if (!certificate_id) {
      return NextResponse.json({ error: 'certificate_id is required' }, { status: 400 });
    }

    // Update certificate
    const { data: certificate, error: updateError } = await supabase
      .from('certificates')
      .update({
        status: is_active ? 'issued' : 'revoked',
        updated_at: new Date().toISOString(),
      })
      .eq('id', certificate_id)
      .eq('school_id', userData.school_id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating certificate:', updateError);
      return NextResponse.json({ error: 'Failed to update certificate' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      certificate,
      message: is_active ? 'Certificate activated' : 'Certificate deactivated'
    });
  } catch (error) {

    console.error('Error in certificate PATCH API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
