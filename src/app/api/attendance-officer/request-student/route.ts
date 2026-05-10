import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_ROLES = new Set([
  'admin', 'principal', 'vice_principal', 'attendance_officer', 'student_affairs',
]);

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { studentId, schoolId, reason } = body ?? {};

  if (typeof studentId !== 'string' || !UUID_RE.test(studentId) ||
      typeof schoolId !== 'string' || !UUID_RE.test(schoolId)) {
    return NextResponse.json({ error: 'studentId and schoolId must be valid UUIDs' }, { status: 400 });
  }

  // Resolve caller profile and verify school membership + role.
  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('id, school_id, active_role')
    .eq('auth_user_id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (!callerProfile || callerProfile.school_id !== schoolId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  if (!ALLOWED_ROLES.has(String(callerProfile.active_role))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Verify the student belongs to the same school.
  const { data: student } = await supabase
    .from('students')
    .select('id, full_name_ar, full_name_en, class_id, section_id')
    .eq('id', studentId)
    .eq('school_id', schoolId)
    .eq('is_active', true)
    .maybeSingle();

  if (!student) {
    return NextResponse.json({ error: 'Student not found' }, { status: 404 });
  }

  const safeReason = typeof reason === 'string' && reason.trim()
    ? reason.trim().slice(0, 500)
    : 'Requested by absence officer to come to office';

  // Create the referral row (table per current schema: student_affairs_referrals).
  const { data: referral, error: referralError } = await supabase
    .from('student_affairs_referrals')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      referred_by_user_id: callerProfile.id,
      reason: 'office_request',
      reason_details: safeReason,
      priority: 'medium',
      status: 'pending_arrival',
    })
    .select('id')
    .single();

  if (referralError || !referral) {
    console.error('[request-student] Failed to create referral:', referralError?.message);
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
  }

  // Notify student affairs / leadership via the alert log. Errors here are non-fatal.
  await supabase
    .from('student_affairs_notifications')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      notification_type: 'student_requested_to_office',
      severity: 'medium',
      title: 'Student requested to office',
      title_ar: 'طلب طالب للمكتب',
      message: `${student.full_name_en || student.full_name_ar} is requested to the absence officer's office.`,
      message_ar: `${student.full_name_ar} مطلوب للحضور إلى مكتب ضابط الغياب.`,
      related_entity_type: 'student_affairs_referrals',
      related_entity_id: referral.id,
    });

  return NextResponse.json({
    success: true,
    referralId: referral.id,
    message: 'Student requested to office successfully',
  });
}
