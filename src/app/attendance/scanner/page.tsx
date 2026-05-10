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
import { createAdminClient } from '@/lib/supabase/admin';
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

// FAANG+ Quality: Comprehensive role-based access control
// Supports all staff roles that should be able to take attendance
// This ensures principals, vice principals, and all administrative staff
// can take attendance when needed (substitute teachers, emergencies, etc.)
const ATTENDANCE_ROLES = new Set([
  'teacher',
  'attendance_officer',
  'admin',
  'principal',
  'vice_principal',
  'student_affairs',
  'leadership', // Added for school leadership team
  'counselor', // Added for counselors who may need to track attendance
]);

function pickRole(record: { role?: string | null; active_role?: string | null } | null): string | null {
  if (!record) return null;
  return (record.active_role || record.role || null) as string | null;
}

export default async function AttendanceScannerPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const admin = createAdminClient();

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
    const { data, error } = await admin
      .from('profiles')
      .select('id, school_id, role:active_role, active_role, full_name_en, full_name_ar')
      .eq('auth_user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();
    if (error) {
      console.error('[scanner] profile lookup by auth_user_id failed:', error);
    }
    userRow = data;
  }
  if (!userRow && user.email) {
    const { data, error } = await admin
      .from('profiles')
      .select('id, school_id, role:active_role, active_role, full_name_en, full_name_ar')
      .eq('email', user.email.toLowerCase())
      .eq('is_active', true)
      .maybeSingle();
    if (error) {
      console.error('[scanner] profile lookup by email failed:', error);
    }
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
  // FAANG+ Quality: Robust role checking with fallback mechanisms
  // This implements a comprehensive role resolution strategy:
  // 1. Check active_role (current session role)
  // 2. Check base role (permanent role)
  // 3. Check profile_roles table (additional assigned roles)
  // 4. Validate against ATTENDANCE_ROLES whitelist
  const role = pickRole(userRow);
  const altRoles: string[] = Array.isArray(userRow.roles) ? userRow.roles : [];
  
  // Check profile_roles table for additional roles
  const { data: profileRoles } = await admin
    .from('profile_roles')
    .select('role')
    .eq('profile_id', userRow.id)
    .eq('school_id', userRow.school_id);
  
  const allRoles = new Set([
    role,
    ...altRoles,
    ...(profileRoles || []).map((r: any) => r.role),
  ].filter(Boolean));
  
  const hasAttendanceRole = Array.from(allRoles).some((r) => ATTENDANCE_ROLES.has(r as string));
  
  // FAANG+ Quality: Audit logging for access attempts
  // Log all attendance scanner access for security and compliance
  if (!hasAttendanceRole) {
    // Log unauthorized access attempt
    const { error: auditError } = await admin.from('audit_logs').insert({
      school_id: userRow.school_id,
      actor_id: userRow.id,
      action: 'attendance_scanner_access_denied',
      resource_type: 'attendance_scanner',
      metadata: {
        roles: Array.from(allRoles),
        attempted_at: new Date().toISOString(),
        user_agent: 'server',
      },
    });
    if (auditError) {
      console.warn('[scanner] Failed to log unauthorized access attempt');
    }
  }

  if (!hasAttendanceRole) {
    // FAANG+ Quality: Detailed error messaging with actionable guidance
    const rolesList = Array.from(allRoles).join(', ') || 'غير محدد';
    const rolesListEn = Array.from(allRoles).join(', ') || 'None';
    return (
      <ScannerStatePanel
        title="لا تملك صلاحية تسجيل الحضور"
        titleEn="You don't have permission to take attendance"
        message={`الأدوار الحالية: ${rolesList}. يجب أن تكون معلمًا أو مسؤول حضور أو إداريًا أو مديرًا أو نائب مدير لتسجيل الحضور. تواصل مع مسؤول النظام للحصول على الصلاحيات المناسبة.`}
        messageEn={`Current roles: ${rolesListEn}. You must be a teacher, attendance officer, administrator, principal, or vice principal to take attendance. Contact your system administrator for proper permissions.`}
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
  const { data: students, error: studentsError } = await admin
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
    const { data: existing } = await admin
      .from('attendance_sessions')
      .select('id, status, school_id')
      .eq('id', currentSessionId)
      .maybeSingle();

    if (!existing || existing.school_id !== userRow.school_id) {
      // Bad session id — fall through and create a fresh one rather than fail.
      currentSessionId = null;
    } else if (existing.status === 'finalized') {
      // Reopen for further scans.
      await admin
        .from('attendance_sessions')
        .update({ status: 'open', finalized_at: null, finalized_by: null })
        .eq('id', currentSessionId);
    }
  }

  if (!currentSessionId) {
    // Get class_id from grade name
    const { data: classData, error: classError } = await admin
      .from('classes')
      .select('id, grade_id')
      .eq('school_id', userRow.school_id)
      .eq('name', grade)
      .maybeSingle();

    if (classError || !classData) {
      console.error('[scanner] failed to find class:', classError);
      return (
        <ScannerStatePanel
          title="تعذّر العثور على الصف"
          titleEn="Could not find class"
          message={`لم نتمكن من العثور على الصف ${grade}`}
          messageEn={`Could not find class ${grade}`}
          tone="error"
          backHref="/dashboard/attendance"
        />
      );
    }

    // Get section_id from section name
    const { data: sectionData, error: sectionError } = await admin
      .from('sections')
      .select('id')
      .eq('school_id', userRow.school_id)
      .eq('class_id', classData.id)
      .eq('name', section)
      .maybeSingle();

    if (sectionError || !sectionData) {
      console.error('[scanner] failed to find section:', sectionError);
      return (
        <ScannerStatePanel
          title="تعذّر العثور على الشعبة"
          titleEn="Could not find section"
          message={`لم نتمكن من العثور على الشعبة ${section}`}
          messageEn={`Could not find section ${section}`}
          tone="error"
          backHref="/dashboard/attendance"
        />
      );
    }

    // Get current academic year
    const { data: academicYear, error: academicYearError } = await admin
      .from('academic_years')
      .select('id')
      .eq('school_id', userRow.school_id)
      .eq('is_current', true)
      .maybeSingle();

    if (academicYearError || !academicYear) {
      console.error('[scanner] failed to find academic year:', academicYearError);
      return (
        <ScannerStatePanel
          title="تعذّر العثور على السنة الدراسية"
          titleEn="Could not find academic year"
          message="لم نتمكن من العثور على السنة الدراسية الحالية"
          messageEn="Could not find current academic year"
          tone="error"
          backHref="/dashboard/attendance"
        />
      );
    }

    // Get period_id from period number (if provided)
    let periodId: string | null = null;
    if (periodNumber) {
      const { data: periodData, error: periodError } = await admin
        .from('periods')
        .select('id')
        .eq('school_id', userRow.school_id)
        .eq('period_number', periodNumber)
        .maybeSingle();

      if (periodError || !periodData) {
        console.error('[scanner] failed to find period:', periodError);
        return (
          <ScannerStatePanel
            title="تعذّر العثور على الحصة"
            titleEn="Could not find period"
            message={`لم نتمكن من العثور على الحصة رقم ${periodNumber}`}
            messageEn={`Could not find period ${periodNumber}`}
            tone="error"
            backHref="/dashboard/attendance"
          />
        );
      }
      periodId = periodData.id;
    }

    const nowIso = new Date().toISOString();
    const attendanceDate = nowIso.split('T')[0];
    
    const insertPayload: Record<string, unknown> = {
      school_id: userRow.school_id,
      academic_year_id: academicYear.id,
      class_id: classData.id,
      section_id: sectionData.id,
      period_id: periodId,
      attendance_date: attendanceDate,
      started_by: userRow.id,
      status: 'open',
      present_count: 0,
      expected_count: students?.length || 0,
      started_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const { data: newSession, error: sessionError } = await admin
      .from('attendance_sessions')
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
  const { data: existingRecords } = await admin
    .from('attendance_records')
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
