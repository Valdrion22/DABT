'use server';

import { createClient } from '@/lib/supabase/server';
import { parseDabtQr } from './qr-parser';
import { verifyQrSignature } from './qr-signing.server';
import { ScanResultType, ScanResponse } from './scan-result-types';
import { ScanContext } from './qr-types';

export async function scanDabtQr({
  rawPayload,
  scanContext,
  sessionId,
  classId,
  sectionId,
  destinationContext,
}: {
  rawPayload: string;
  scanContext: ScanContext;
  sessionId?: string;
  classId?: string;
  sectionId?: string;
  destinationContext?: string;
}): Promise<ScanResponse> {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { ok: false, result: 'error', message: 'Unauthorized' };
  }

  const { data: userProfile, error: profileError } = await (supabase as any)
    .from('profiles')
    .select('id, role:active_role, school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (profileError || !userProfile) {
    return { ok: false, result: 'error', message: 'User profile not found' };
  }

  const { id: actorProfileId, role: actorRole, school_id: schoolId } = userProfile;

  const authCheck = authorizeScanContext(actorRole, scanContext);
  if (!authCheck) {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'unauthorized_role');
    return { ok: false, result: 'unauthorized_role', message: 'Role not authorized for this scan context' };
  }

  const parsed = parseDabtQr(rawPayload);
  if (!parsed) {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'invalid_format');
    return { ok: false, result: 'invalid_format', message: 'Invalid QR format' };
  }

  const isValidSignature = verifyQrSignature(parsed.credentialType, parsed.publicToken, parsed.signature);
  if (!isValidSignature) {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'invalid_signature');
    return { ok: false, result: 'invalid_signature', message: 'Invalid QR signature' };
  }

  const { data: credential } = await (supabase as any)
    .from('student_cards')
    .select('*, students(id, full_name_ar, full_name_en, section, grade, photo_url)')
    .eq('qr_token', parsed.publicToken)
    .single();

  if (!credential) {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'credential_not_found');
    return { ok: false, result: 'credential_not_found', message: 'Credential not found' };
  }

  credential.credential_type = 'student_identity';
  credential.public_token = credential.qr_token;

  if (credential.status !== 'active') {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'credential_inactive', credential.id);
    return { ok: false, result: 'credential_inactive', message: 'Credential is not active' };
  }

  if (credential.expires_at && new Date(credential.expires_at) < new Date()) {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'credential_expired', credential.id);
    return { ok: false, result: 'credential_expired', message: 'Credential has expired' };
  }

  if (credential.school_id !== schoolId) {
    await logScanEvent(supabase, schoolId, actorProfileId, actorRole, scanContext, rawPayload, 'wrong_school', credential.id);
    return { ok: false, result: 'wrong_school', message: 'Credential belongs to another school' };
  }

  const student = credential.students;
  const studentData = student ? {
    id: student.id,
    name: student.full_name_ar || student.full_name_en,
    className: student.grade,
    sectionName: student.section,
    photoUrl: student.photo_url
  } : undefined;

  let response: ScanResponse;

  switch (scanContext) {
    case 'attendance':
      response = await handleAttendanceScan(supabase, credential, studentData, sessionId, schoolId, actorProfileId, actorRole);
      break;
    case 'student_status':
    case 'permission_check':
      response = await handleStudentStatusScan(supabase, credential, studentData, schoolId, actorProfileId, actorRole);
      break;
    case 'health_card':
      response = await handleHealthCardScan(supabase, credential, studentData, actorRole);
      break;
    default:
      response = { ok: false, result: 'error', message: 'Unsupported scan context' };
  }

  await logScanEvent(
    supabase,
    schoolId,
    actorProfileId,
    actorRole,
    scanContext,
    rawPayload,
    response.result,
    credential.id,
    student?.id ?? null,
    sessionId ?? null
  );

  return response;
}

function authorizeScanContext(role: string, context: ScanContext): boolean {
  if (role === 'teacher') {
    return ['attendance', 'student_status', 'permission_check', 'health_card'].includes(context);
  }
  if (role === 'student_affairs') {
    return ['student_status', 'permission_check', 'health_card', 'admin_verify'].includes(context);
  }
  if (['principal', 'admin'].includes(role)) {
    return true;
  }
  if (role === 'absence_officer') {
    return ['attendance', 'student_status', 'permission_check', 'health_card'].includes(context);
  }
  return false;
}

async function logScanEvent(
  supabase: any,
  schoolId: string,
  actorUserId: string,
  actorRole: string,
  scanContext: string,
  rawPayload: string,
  result: string,
  qrCredentialId?: string,
  studentId?: number | null,
  sessionId?: string | null
) {
  await supabase.from('audit_logs').insert({
    school_id: schoolId,
    actor_profile_id: actorUserId,
    action: `qr_scan_${result}`,
    entity_table: 'student_cards',
    entity_id: qrCredentialId ?? null,
    new_values: {
      actor_role: actorRole,
      scan_context: scanContext,
      raw_payload: rawPayload,
      result,
      student_id: studentId ?? null,
      session_id: sessionId ?? null,
    },
  });
}

async function handleAttendanceScan(
  supabase: any,
  credential: any,
  student: any,
  sessionId: string | undefined,
  schoolId: string,
  actorUserId: string,
  actorRole: string
): Promise<ScanResponse> {
  if (credential.credential_type !== 'student_identity') {
    return { ok: false, result: 'invalid_format', message: 'Please use student identity card for attendance.' };
  }

  if (!sessionId) {
    return { ok: false, result: 'error', message: 'No attendance session provided' };
  }

  const { data: session } = await supabase
    .from('attendance_sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (!session) {
    return { ok: false, result: 'error', message: 'Session not found' };
  }

  if (student && session.grade && session.section) {
    if (student.className !== session.grade || student.sectionName !== session.section) {
      return { ok: false, result: 'wrong_class', message: 'Student does not belong to this class', student };
    }
  }

  const { data: existingRecord } = await supabase
    .from('attendance_records')
    .select('id')
    .eq('session_id', sessionId)
    .eq('student_id', student.id)
    .single();

  if (existingRecord) {
    return {
      ok: true,
      result: 'already_recorded',
      message: 'Attendance already recorded',
      student,
      attendance: { sessionId }
    };
  }

  const { error: insertError } = await supabase
    .from('attendance_records')
    .insert({
      school_id: schoolId,
      session_id: sessionId,
      student_id: student.id,
      scanned_card_id: credential.id,
      status: 'present',
      source: 'scanner',
      marked_by: actorUserId
    });

  if (insertError) {
    return { ok: false, result: 'error', message: 'Failed to record attendance: ' + insertError.message };
  }

  return {
    ok: true,
    result: 'attendance_recorded',
    message: 'Attendance recorded successfully',
    student,
    attendance: { sessionId, status: 'present' }
  };
}

async function handleStudentStatusScan(
  supabase: any,
  credential: any,
  student: any,
  schoolId: string,
  actorUserId: string,
  actorRole: string
): Promise<ScanResponse> {
  if (!['student_identity', 'health_card'].includes(credential.credential_type)) {
    return { ok: false, result: 'invalid_format', message: 'Invalid card for student status check.' };
  }

  const { data: passes } = await supabase
    .from('exit_requests')
    .select('*')
    .eq('student_id', student.id)
    .in('status', ['open', 'overdue'])
    .order('created_at', { ascending: false })
    .limit(1);

  const activePass = passes && passes.length > 0 ? passes[0] : null;

  if (activePass) {
    const expectedReturn = activePass.expected_return_at ? new Date(activePass.expected_return_at) : null;
    const isOverdue = expectedReturn && expectedReturn < new Date();

    if (isOverdue && activePass.status !== 'overdue') {
      await supabase.from('exit_requests').update({ status: 'overdue' }).eq('id', activePass.id);
    }

    return {
      ok: true,
      result: isOverdue ? 'permission_overdue' : 'outside_with_permission',
      message: isOverdue ? 'Permission is overdue' : 'Student has permission',
      student,
      movement: {
        status: isOverdue ? 'overdue' : 'outside_with_permission',
        destinationName: activePass.destination,
        openedAt: activePass.requested_at,
        expectedReturnAt: activePass.expected_return_at,
        actionHint: isOverdue ? 'Send student back to class immediately.' : `Student should be at: ${activePass.destination}`
      }
    };
  }

  return {
    ok: true,
    result: 'outside_without_permission',
    message: 'No active permission found.',
    student,
    movement: {
      status: 'outside_without_permission',
      actionHint: 'Student should be in class.'
    }
  };
}

async function handleHealthCardScan(
  supabase: any,
  credential: any,
  student: any,
  actorRole: string
): Promise<ScanResponse> {
  let healthCard: any = null;

  if (credential.credential_type === 'health_card') {
    const result = await supabase
      .from('health_cards')
      .select('*')
      .eq('qr_credential_id', credential.id)
      .single();
    healthCard = result.data;
  } else if (credential.credential_type === 'student_identity') {
    const result = await supabase
      .from('health_cards')
      .select('*')
      .eq('student_id', student.id)
      .eq('status', 'active')
      .limit(1)
      .single();
    healthCard = result.data;
  }

  if (!healthCard) {
    return { ok: false, result: 'error', message: 'No active health card found for this student.' };
  }

  if (healthCard.status !== 'active') {
    return {
      ok: false,
      result: healthCard.status === 'expired' ? 'health_card_expired' : 'health_card_revoked',
      message: `Health card is ${healthCard.status}`
    };
  }

  const isTeacher = actorRole === 'teacher';

  return {
    ok: true,
    result: 'health_card_valid',
    message: 'Real DABT health card',
    student,
    healthCard: {
      id: healthCard.id,
      type: healthCard.card_type,
      status: healthCard.status,
      startDate: healthCard.start_date,
      endDate: healthCard.end_date,
      privileges: healthCard.privileges
    }
  };
}
