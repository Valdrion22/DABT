import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

/**
 * GET /api/attendance/session
 * Get students for a class session
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const grade = searchParams.get('grade');
    const section = searchParams.get('section');
    const sessionId = searchParams.get('session') || undefined;

    if (!grade || !section) {
      return NextResponse.json(
        { success: false, error: 'Grade and section are required' },
        { status: 400 }
      );
    }

    // Get school ID from authenticated user
    const supabase = (await createClient()) as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: userData } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData?.school_id) {
      return NextResponse.json(
        { success: false, error: 'School not found' },
        { status: 404 }
      );
    }

    const schoolId = userData.school_id;

    // Fetch students using new schema
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('*, grades(name), classes(name), sections(name)')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('full_name_ar');

    if (studentsError) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch students' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      students: students || [],
      total: students?.length || 0,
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
 * POST /api/attendance/session
 * Save attendance for a session
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = (await createClient()) as any;
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    const { sessionId, scannedPersonIds, classData } = body;

    if (!scannedPersonIds || !Array.isArray(scannedPersonIds)) {
      return NextResponse.json(
        { success: false, error: 'Invalid scanned person IDs' },
        { status: 400 }
      );
    }

    const userId = user.id;

    // Get school_id from users table
    const { data: userData, error: userDataError } = await supabase
      .from('profiles')
      .select('school_id')
      .eq('id', userId)
      .single();

    if (userDataError || !userData || !(userData as any).school_id) {
      return NextResponse.json(
        { success: false, error: 'No school ID found for user' },
        { status: 403 }
      );
    }

    const schoolId = (userData as any).school_id as string;

    const { data: roleData } = await supabase
      .from('profiles')
      .select('role:active_role')
      .eq('id', userId)
      .single();

    if (!roleData || !['teacher', 'attendance_officer', 'admin', 'principal', 'vice_principal'].includes(roleData.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Get teacher info (person_id may be null for some users)
    const { data: teacher } = await supabase
      .from('profiles')
      .select('person_id')
      .eq('id', userId)
      .single();

    const teacherPersonId = teacher && (teacher as any).person_id ? ((teacher as any).person_id as number) : null;

    // Create or get session
    let finalSessionId = sessionId;
    
    if (!finalSessionId && classData) {
      // Create new scan session
      const { data: newSession, error: sessionError } = await supabase
        .from('attendance_sessions')
        .insert({
          school_id: schoolId,
          teacher_id: teacherPersonId,
          mode: 'attendance',
          grade: classData.grade,
          section: classData.section,
          subject: classData.subject,
          period_number: classData.period,
          started_at: new Date().toISOString(),
          location: `Grade ${classData.grade}-${classData.section}`,
          status: 'active',
        } as any)
        .select('id')
        .single();

      if (sessionError || !newSession || !(newSession as any).id) {
        return NextResponse.json(
          { success: false, error: 'Failed to create session' },
          { status: 500 }
        );
      }

      finalSessionId = (newSession as any).id;
    }

    if (!finalSessionId) {
      return NextResponse.json(
        { success: false, error: 'No session ID provided' },
        { status: 400 }
      );
    }

    if (finalSessionId) {
      const { data: existingSession } = await supabase
        .from('attendance_sessions')
        .select('id')
        .eq('id', finalSessionId)
        .eq('school_id', schoolId)
        .maybeSingle();

      if (!existingSession) {
        return NextResponse.json(
          { success: false, error: 'Session not found in your school' },
          { status: 404 }
        );
      }
    }

    // Create scan events for each scanned student
    const scanEvents = scannedPersonIds.map((personId: number) => ({
      session_id: finalSessionId,
      person_id: personId,
      school_id: schoolId,
      scanner_location: classData ? `Grade ${classData.grade}-${classData.section}` : 'Attendance Scanner',
      timestamp: new Date().toISOString(),
      card_type: 'standard' as const,
      hmac_valid: true,
    }));

    const { data: savedEvents, error: saveError } = await supabase
      .from('scan_events')
      .insert(scanEvents as any)
      .select();

    if (saveError) {
      return NextResponse.json(
        { success: false, error: 'Failed to save attendance' },
        { status: 500 }
      );
    }

    // Update scan session stats
    await supabase
      .from('attendance_sessions')
      .update({
        ended_at: new Date().toISOString(),
        total_scans: scannedPersonIds.length,
        unique_students: scannedPersonIds.length,
        status: 'completed' as const,
      } as any)
      .eq('id', finalSessionId);

    return NextResponse.json({
      success: true,
      sessionId: finalSessionId,
      saved: savedEvents?.length || 0,
      message: `Successfully saved attendance for ${scannedPersonIds.length} students`,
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
