import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/attendance/edit-period
 * 
 * Edit attendance status for a single period
 * Creates audit log entry
 * 
 * Body:
 * {
 *   recordId?: UUID (if editing existing record)
 *   studentId: UUID
 *   schoolId: UUID
 *   date: YYYY-MM-DD
 *   periodId: number
 *   periodNumber: number
 *   newStatus: 'present' | 'excused_absent' | 'unexcused_absent'
 *   reason: string (required if changing to/from excused)
 *   notes?: string
 * }
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      recordId,
      studentId,
      schoolId,
      date,
      periodId,
      periodNumber,
      newStatus,
      reason,
      notes
    } = body;

    // Validate required fields
    if (!studentId || !schoolId || !date || !periodId || !newStatus) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate status
    const validStatuses = ['present', 'excused_absent', 'unexcused_absent'];
    if (!validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be: present, excused_absent, or unexcused_absent' },
        { status: 400 }
      );
    }

    // Get user info for audit
    const { data: userData } = await supabase
      .from('profiles')
      .select('id, role:active_role, school_id')
      .eq('auth_user_id', user.id)
      .single();

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify user has permission (teacher, absence_officer, or principal)
    const allowedRoles = ['teacher', 'attendance_officer', 'principal', 'vice_principal', 'admin'];
    if (!allowedRoles.includes(userData.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    // Verify school_id matches
    if (userData.school_id !== schoolId) {
      return NextResponse.json(
        { error: 'School mismatch' },
        { status: 403 }
      );
    }

    let oldStatus = null;
    let oldReviewStatus = null;

    if (recordId) {
      // Editing existing record
      const { data: existingRecord } = await supabase
        .from('attendance_records')
        .select('status')
        .eq('id', recordId)
        .single();

      if (existingRecord) {
        oldStatus = existingRecord.status;
      }

      // Require reason if changing to/from excused
      if (
        (newStatus === 'excused_absent' && oldStatus !== 'excused_absent') ||
        (oldStatus === 'excused_absent' && newStatus !== 'excused_absent')
      ) {
        if (!reason || reason.trim() === '') {
          return NextResponse.json(
            { error: 'Reason required when changing excuse status' },
            { status: 400 }
          );
        }
      }

      // Update existing record
      const { error: updateError } = await supabase
        .from('attendance_records')
        .update({
          status: newStatus === 'excused_absent' ? 'excused' : newStatus === 'unexcused_absent' ? 'absent' : newStatus,
          marked_by: userData.id,
          marked_at: new Date().toISOString(),
          notes: notes || null,
        })
        .eq('id', recordId);

      if (updateError) throw updateError;

    } else {
      // Creating new record
      oldStatus = null;
      oldReviewStatus = null;

      const { data: student } = await supabase
        .from('students')
        .select('class_id, section_id')
        .eq('id', studentId)
        .eq('school_id', schoolId)
        .single();

      const { data: academicYear } = await supabase
        .from('academic_years')
        .select('id')
        .eq('school_id', schoolId)
        .eq('is_current', true)
        .maybeSingle();

      if (!student?.class_id || !student?.section_id || !academicYear?.id) {
        return NextResponse.json(
          { error: 'Cannot create attendance without student class/section and current academic year' },
          { status: 400 }
        );
      }

      const { data: session, error: sessionError } = await supabase
        .from('attendance_sessions')
        .upsert({
          school_id: schoolId,
          academic_year_id: academicYear.id,
          class_id: student.class_id,
          section_id: student.section_id,
          period_id: periodId,
          attendance_date: date,
          started_by: userData.id,
          status: 'open',
        }, { onConflict: 'school_id,section_id,period_id,attendance_date' })
        .select('id')
        .single();

      if (sessionError || !session?.id) throw sessionError;

      const { error: insertError } = await supabase
        .from('attendance_records')
        .insert({
          school_id: schoolId,
          session_id: session.id,
          student_id: studentId,
          status: newStatus === 'present' ? 'present' : 
                  newStatus === 'excused_absent' ? 'excused' : 'absent',
          source: 'manual',
          marked_by: userData.id,
          marked_at: new Date().toISOString(),
          notes: notes || null,
        });

      if (insertError) throw insertError;
    }

    // Create audit log entry
    const { error: auditError } = await supabase
      .from('audit_logs')
      .insert({
        school_id: schoolId,
        actor_profile_id: userData.id,
        action: 'attendance_status_updated',
        entity_table: 'attendance_records',
        entity_id: recordId || null,
        old_values: { status: oldStatus, review_status: oldReviewStatus },
        new_values: {
          student_id: studentId,
          date,
          period_id: periodId,
          period_number: periodNumber,
          status: newStatus,
          change_reason: reason,
        },
      });

    if (auditError) {
      console.error('Failed to create audit log:', auditError);
      // Don't fail the request if audit log fails
    }

    // Recalculate daily attendance summary
    try {
      await supabase.rpc('recalculate_daily_attendance', {
        p_student_id: studentId,
        p_school_id: schoolId,
        p_date: date,
      });
    } catch (summaryError) {
      console.error('Failed to recalculate daily summary:', summaryError);
      // Don't fail the request
    }

    return NextResponse.json({
      success: true,
      message: 'Attendance updated successfully',
    });

  } catch (error) {
    console.error('Error editing attendance:', error);
    return NextResponse.json(
      { error: 'Failed to update attendance' },
      { status: 500 }
    );
  }
}
