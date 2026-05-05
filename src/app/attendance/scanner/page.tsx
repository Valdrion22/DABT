/**
 * Premium QR Attendance Scanner - Server Component
 *
 * Loads context (teacher, class, students, existing attendance) and
 * hands off to the client scanner. On any failure we render a clear
 * inline error / warning instead of silently redirecting back to the
 * homepage — the previous behavior was the source of the "scan button
 * sends me back to the dashboard" bug.
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AttendanceScannerClient } from './scanner-client';
import { ScannerStatePanel } from './scanner-state-panel';

interface PageProps {
  searchParams: Promise<{
    grade?: string;
    section?: string;
    subject?: string;
    period?: string;
    sessionId?: string;
  }>;
}

const ATTENDANCE_ROLES = new Set([
  'teacher',
  'attendance_officer',
  'admin',
  'principal',
  'vice_principal',
]);

function pickRole(record: { role?: string | null; active_role?: string | null } | null): string | null {
  if (!record) return null;
  return (record.active_role || record.role || null) as string | null;
}

export default async function AttendanceScannerPage({ searchParams }: PageProps) {
  const supabase = await createClient();

  // 1. Auth — only true unauthenticated state should ever bounce to /login.
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect('/login');
  }

  // 2. Resolve user record. Try id first (the common path), then fall back
  //    to email — the auth parser does the same fallback, so the scanner
  //    must agree or some accounts will never resolve.
  let userRow: any = null;
  {
    const { data } = await supabase
      .from('users')
      .select('id, school_id, role, active_role, roles, full_name_en, full_name_ar')
      .eq('id', user.id)
      .maybeSingle();
    userRow = data;
  }
  if (!userRow && user.email) {
    const { data } = await supabase
      .from('users')
      .select('id, school_id, role, active_role, roles, full_name_en, full_name_ar')
      .eq('email', user.email.toLowerCase())
      .maybeSingle();
    userRow = data;
  }

  if (!userRow || !userRow.school_id) {
    return (
      <ScannerStatePanel
        title="تعذّر تحميل بيانات المستخدم"
        titleEn="Unable to load your account"
        message="لم نتمكن من العثور على ملفك الشخصي أو مدرستك. تواصل مع مسؤول النظام."
        messageEn="We couldn't find your profile or school. Please contact the system administrator."
        tone="error"
        backHref="/dashboard/attendance"
      />
    );
  }

  // 3. Role — accept any role that's allowed to take attendance, and
  //    consider both `role` and `active_role` (dual-role accounts).
  const role = pickRole(userRow);
  const altRoles: string[] = Array.isArray(userRow.roles) ? userRow.roles : [];
  const hasAttendanceRole =
    (role && ATTENDANCE_ROLES.has(role)) ||
    altRoles.some((r) => ATTENDANCE_ROLES.has(r));

  if (!hasAttendanceRole) {
    return (
      <ScannerStatePanel
        title="لا تملك صلاحية تسجيل الحضور"
        titleEn="You don't have permission to take attendance"
        message={`الدور الحالي: ${role || 'غير محدد'}. تواصل مع مسؤول النظام لإضافة صلاحية الحضور.`}
        messageEn={`Current role: ${role || 'unknown'}. Contact the system administrator to grant attendance permission.`}
        tone="error"
        backHref="/dashboard"
      />
    );
  }

  const params = await searchParams;
  const grade = params.grade?.trim();
  const section = params.section?.trim();
  const subject = params.subject?.trim();
  const periodStr = params.period?.trim();
  const sessionParam = params.sessionId?.trim();

  // 4. Required class context.
  if (!grade || !section) {
    return (
      <ScannerStatePanel
        title="معلومات الصف ناقصة"
        titleEn="Missing class context"
        message="لم يتم تمرير الصف أو الشعبة. ارجع إلى صفحة الحضور واختر الحصة من جديد."
        messageEn="The class or section was not provided. Return to the attendance page and pick a class."
        tone="warning"
        backHref="/dashboard/attendance"
      />
    );
  }

  // 5. Roster — show an inline error if Supabase rejects the query (RLS,
  //    schema drift, etc.) instead of redirecting.
  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select('id, full_name_ar, full_name_en, grade, section, photo_url, student_id_number')
    .eq('school_id', userRow.school_id)
    .eq('grade', grade)
    .eq('section', section)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .order('full_name_ar');

  if (studentsError) {
    console.error('[scanner] students fetch failed:', studentsError);
    return (
      <ScannerStatePanel
        title="تعذّر تحميل قائمة الطلاب"
        titleEn="Failed to load students"
        message={studentsError.message}
        messageEn={studentsError.message}
        tone="error"
        backHref={`/dashboard/attendance`}
      />
    );
  }

  if (!students || students.length === 0) {
    return (
      <ScannerStatePanel
        title="لا يوجد طلاب في هذا الصف"
        titleEn="No students in this class"
        message={`لم نجد أي طلاب نشطين في الصف ${grade} - ${section}.`}
        messageEn={`We couldn't find any active students in grade ${grade} section ${section}.`}
        tone="warning"
        backHref="/dashboard/attendance"
      />
    );
  }

  // 6. Schedule sanity check disabled for now
  //    Will be re-enabled once class_sessions is added to database types
  const periodNumber = periodStr ? parseInt(periodStr, 10) : null;

  // 7. Resolve or create the scan_session. Use the *real* schema from
  //    /api/attendance/batch-submit so RLS and NOT NULL constraints are
  //    satisfied. Reuse the session that was passed in if it exists; if
  //    it was already closed, reopen it so testing can continue.
  let currentSessionId: string | null = sessionParam && sessionParam.length > 0 ? sessionParam : null;

  if (currentSessionId) {
    const { data: existing } = await supabase
      .from('scan_sessions')
      .select('id, status, school_id')
      .eq('id', currentSessionId)
      .maybeSingle();

    if (!existing || existing.school_id !== userRow.school_id) {
      // Bad session id — fall through and create a fresh one rather than fail.
      currentSessionId = null;
    } else if (existing.status === 'completed' || existing.status === 'cancelled') {
      // Reopen for further scans.
      await supabase
        .from('scan_sessions')
        .update({ status: 'active', ended_at: null })
        .eq('id', currentSessionId);
    }
  }

  if (!currentSessionId) {
    const nowIso = new Date().toISOString();
    const insertPayload: Record<string, unknown> = {
      school_id: userRow.school_id,
      teacher_id: user.id,
      grade,
      section,
      subject: subject || null,
      period_number: periodNumber,
      started_at: nowIso,
      status: 'active',
      mode: 'attendance',
      location: `Grade ${grade}-${section}`,
      session_date: nowIso.split('T')[0],
      total_scans: 0,
      unique_students: 0,
    };

    const { data: newSession, error: sessionError } = await supabase
      .from('scan_sessions')
      .insert(insertPayload as any)
      .select('id')
      .single();

    if (sessionError || !newSession) {
      console.error('[scanner] failed to create session:', sessionError);
      return (
        <ScannerStatePanel
          title="تعذّر إنشاء جلسة الحضور"
          titleEn="Could not create attendance session"
          message={sessionError?.message || 'خطأ غير معروف'}
          messageEn={sessionError?.message || 'Unknown error'}
          tone="error"
          backHref="/dashboard/attendance"
        />
      );
    }

    currentSessionId = (newSession as any).id as string;
  }

  // 8. Existing attendance for this session.
  const { data: existingRecords } = await supabase
    .from('attendance_logs')
    .select('student_id, scanned_at, status')
    .eq('session_id', currentSessionId);

  const initialAttendance: Record<number, { scannedAt: string; status: string }> = {};
  for (const r of existingRecords || []) {
    initialAttendance[(r as any).student_id] = {
      scannedAt: (r as any).scanned_at,
      status: (r as any).status,
    };
  }

  return (
    <AttendanceScannerClient
        sessionId={currentSessionId}
        teacherId={user.id}
        teacherName={userRow.full_name_ar || userRow.full_name_en || 'المعلم'}
        schoolId={userRow.school_id}
        grade={grade}
        section={section}
        subject={subject}
        period={periodNumber ?? undefined}
        students={(students as any[]) || []}
        initialAttendance={initialAttendance}
      />
  );
}

// Tell Next this page is dynamic — it depends on auth & query params.
export const dynamic = 'force-dynamic';
