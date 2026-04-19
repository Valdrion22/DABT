import { NextRequest, NextResponse } from 'next/server';
import { getStudentsForClass } from '@/lib/services/attendance.service';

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

    const result = await getStudentsForClass(grade, section, sessionId);

    return NextResponse.json({
      success: true,
      students: result.students,
      total: result.total,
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
    const supabase = await createClient();
    const body = await request.json();
    
    const { sessionId, scannedPersonIds, classData } = body;

    if (!scannedPersonIds || !Array.isArray(scannedPersonIds)) {
      return NextResponse.json(
        { success: false, error: 'Invalid scanned person IDs' },
        { status: 400 }
      );
    }

    // Get current user
    const { data: { session: authSession } } = await supabase.auth.getSession();
    if (!authSession) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const schoolId = authSession.user.user_metadata?.school_id;
    const userId = authSession.user.id;

    if (!schoolId) {
      return NextResponse.json(
        { success: false, error: 'No school ID found' },
        { status: 403 }
      );
    }

    // Get teacher info (person_id may be null for some users)
    const { data: teacher } = await supabase
      .from('users')
      .select('person_id')
      .eq('id', userId)
      .single();

    const teacherPersonId = teacher?.person_id || null;

    // Create or get session
    let finalSessionId = sessionId;
    
    if (!finalSessionId && classData) {
      // Create new scan session
      const { data: newSession, error: sessionError } = await supabase
        .from('scan_sessions')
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
        })
        .select('id')
        .single();

      if (sessionError || !newSession) {
        console.error('Error creating session:', sessionError);
        return NextResponse.json(
          { success: false, error: 'Failed to create session' },
          { status: 500 }
        );
      }

      finalSessionId = newSession.id;
    }

    if (!finalSessionId) {
      return NextResponse.json(
        { success: false, error: 'No session ID provided' },
        { status: 400 }
      );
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
      .insert(scanEvents)
      .select();

    if (saveError) {
      console.error('Error saving scan events:', saveError);
      return NextResponse.json(
        { success: false, error: 'Failed to save attendance' },
        { status: 500 }
      );
    }

    // Update scan session stats
    await supabase
      .from('scan_sessions')
      .update({
        ended_at: new Date().toISOString(),
        total_scans: scannedPersonIds.length,
        unique_students: scannedPersonIds.length,
        status: 'completed',
      })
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
