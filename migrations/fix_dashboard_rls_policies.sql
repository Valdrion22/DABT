-- Fix Dashboard RLS Policies
-- This migration fixes RLS policies to allow all roles to access dashboard data
-- Issue: attendance_officer-only policies were blocking other roles from viewing data

-- ============================================================================
-- PROBLEM: Current RLS policies only allow 'attendance_officer' role
-- SOLUTION: Update policies to include all staff roles (teacher, principal, admin, etc.)
-- ============================================================================

BEGIN;

-- Helper function to check if user is staff in a school
CREATE OR REPLACE FUNCTION is_staff_in_school(target_school_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = target_school_id
    AND role IN ('teacher', 'principal', 'vice_principal', 'admin', 'attendance_officer', 'student_affairs')
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STUDENTS TABLE - All staff can view students in their school
-- ============================================================================

DROP POLICY IF EXISTS "attendance_officer_select_students" ON students;
DROP POLICY IF EXISTS "student_affairs_select_students" ON students;

CREATE POLICY "staff_select_students"
ON students
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

COMMENT ON POLICY "staff_select_students" ON students IS 
'All staff members can view students in their school';

-- ============================================================================
-- DAILY_ATTENDANCE_SUMMARY - All staff can view, attendance_officer can modify
-- ============================================================================

DROP POLICY IF EXISTS "attendance_officer_select_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "attendance_officer_update_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "attendance_officer_insert_daily_summary" ON daily_attendance_summary;

CREATE POLICY "staff_select_daily_summary"
ON daily_attendance_summary
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

CREATE POLICY "attendance_officer_modify_daily_summary"
ON daily_attendance_summary
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = daily_attendance_summary.school_id
    AND role IN ('attendance_officer', 'admin', 'principal')
    AND is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = daily_attendance_summary.school_id
    AND role IN ('attendance_officer', 'admin', 'principal')
    AND is_active = true
  )
);

COMMENT ON POLICY "staff_select_daily_summary" ON daily_attendance_summary IS 
'All staff can view attendance summaries in their school';

COMMENT ON POLICY "attendance_officer_modify_daily_summary" ON daily_attendance_summary IS 
'Attendance officers, admins, and principals can modify attendance summaries';

-- ============================================================================
-- ATTENDANCE_LOGS - All staff can view, attendance_officer can modify
-- ============================================================================

DROP POLICY IF EXISTS "attendance_officer_select_attendance_logs" ON attendance_logs;
DROP POLICY IF EXISTS "attendance_officer_update_attendance_logs" ON attendance_logs;

CREATE POLICY "staff_select_attendance_logs"
ON attendance_logs
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

CREATE POLICY "attendance_officer_modify_attendance_logs"
ON attendance_logs
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = attendance_logs.school_id
    AND role IN ('attendance_officer', 'admin', 'principal', 'teacher')
    AND is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = attendance_logs.school_id
    AND role IN ('attendance_officer', 'admin', 'principal', 'teacher')
    AND is_active = true
  )
);

COMMENT ON POLICY "staff_select_attendance_logs" ON attendance_logs IS 
'All staff can view attendance logs in their school';

COMMENT ON POLICY "attendance_officer_modify_attendance_logs" ON attendance_logs IS 
'Teachers, attendance officers, admins, and principals can modify attendance logs';

-- ============================================================================
-- ATTENDANCE_AUDIT_LOG - All staff can view, attendance_officer can insert
-- ============================================================================

DROP POLICY IF EXISTS "attendance_officer_select_audit_log" ON attendance_audit_log;
DROP POLICY IF EXISTS "attendance_officer_insert_audit_log" ON attendance_audit_log;

CREATE POLICY "staff_select_audit_log"
ON attendance_audit_log
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

CREATE POLICY "staff_insert_audit_log"
ON attendance_audit_log
FOR INSERT
TO authenticated
WITH CHECK (
  is_staff_in_school(school_id)
);

COMMENT ON POLICY "staff_select_audit_log" ON attendance_audit_log IS 
'All staff can view audit logs in their school';

COMMENT ON POLICY "staff_insert_audit_log" ON attendance_audit_log IS 
'All staff can create audit log entries in their school';

-- ============================================================================
-- LATE_POLICY - All staff can view
-- ============================================================================

DROP POLICY IF EXISTS "attendance_officer_select_late_policy" ON late_policy;

CREATE POLICY "staff_select_late_policy"
ON late_policy
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

COMMENT ON POLICY "staff_select_late_policy" ON late_policy IS 
'All staff can view late policies in their school';

-- ============================================================================
-- SCAN_SESSIONS - All staff can view, teachers can create
-- ============================================================================

DROP POLICY IF EXISTS "staff_select_scan_sessions" ON scan_sessions;
DROP POLICY IF EXISTS "teacher_manage_scan_sessions" ON scan_sessions;

CREATE POLICY "staff_select_scan_sessions"
ON scan_sessions
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

CREATE POLICY "teacher_manage_scan_sessions"
ON scan_sessions
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = scan_sessions.school_id
    AND role IN ('teacher', 'admin', 'principal', 'attendance_officer')
    AND is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = scan_sessions.school_id
    AND role IN ('teacher', 'admin', 'principal', 'attendance_officer')
    AND is_active = true
  )
);

COMMENT ON POLICY "staff_select_scan_sessions" ON scan_sessions IS 
'All staff can view scan sessions in their school';

COMMENT ON POLICY "teacher_manage_scan_sessions" ON scan_sessions IS 
'Teachers and admins can manage scan sessions';

-- ============================================================================
-- SCAN_EVENTS - All staff can view, teachers can create
-- ============================================================================

DROP POLICY IF EXISTS "staff_select_scan_events" ON scan_events;
DROP POLICY IF EXISTS "teacher_insert_scan_events" ON scan_events;

CREATE POLICY "staff_select_scan_events"
ON scan_events
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM scan_sessions
    WHERE scan_sessions.id = scan_events.session_id
    AND is_staff_in_school(scan_sessions.school_id)
  )
);

CREATE POLICY "teacher_insert_scan_events"
ON scan_events
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM scan_sessions
    JOIN users ON users.id = auth.uid()
    WHERE scan_sessions.id = scan_events.session_id
    AND scan_sessions.school_id = users.school_id
    AND users.role IN ('teacher', 'admin', 'principal', 'attendance_officer')
    AND users.is_active = true
  )
);

COMMENT ON POLICY "staff_select_scan_events" ON scan_events IS 
'All staff can view scan events in their school';

COMMENT ON POLICY "teacher_insert_scan_events" ON scan_events IS 
'Teachers and admins can create scan events';

-- ============================================================================
-- EXIT_REQUESTS - All staff can view
-- ============================================================================

DROP POLICY IF EXISTS "staff_select_exit_requests" ON exit_requests;

CREATE POLICY "staff_select_exit_requests"
ON exit_requests
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

COMMENT ON POLICY "staff_select_exit_requests" ON exit_requests IS 
'All staff can view exit requests in their school';

-- ============================================================================
-- BEHAVIOR_INCIDENTS - All staff can view
-- ============================================================================

DROP POLICY IF EXISTS "staff_select_behavior_incidents" ON behavior_incidents;

CREATE POLICY "staff_select_behavior_incidents"
ON behavior_incidents
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

COMMENT ON POLICY "staff_select_behavior_incidents" ON behavior_incidents IS 
'All staff can view behavior incidents in their school';

-- ============================================================================
-- CLASS_SESSIONS - All staff can view, teachers can manage their own
-- ============================================================================

DROP POLICY IF EXISTS "staff_select_class_sessions" ON class_sessions;
DROP POLICY IF EXISTS "teacher_manage_class_sessions" ON class_sessions;

CREATE POLICY "staff_select_class_sessions"
ON class_sessions
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

CREATE POLICY "teacher_manage_class_sessions"
ON class_sessions
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = class_sessions.school_id
    AND (
      role IN ('admin', 'principal')
      OR (role = 'teacher' AND id = class_sessions.teacher_id)
    )
    AND is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND school_id = class_sessions.school_id
    AND (
      role IN ('admin', 'principal')
      OR (role = 'teacher' AND id = class_sessions.teacher_id)
    )
    AND is_active = true
  )
);

COMMENT ON POLICY "staff_select_class_sessions" ON class_sessions IS 
'All staff can view class sessions in their school';

COMMENT ON POLICY "teacher_manage_class_sessions" ON class_sessions IS 
'Teachers can manage their own class sessions, admins can manage all';

-- ============================================================================
-- SCHEDULE_TEMPLATES - All staff can view
-- ============================================================================

DROP POLICY IF EXISTS "staff_select_schedule_templates" ON schedule_templates;

CREATE POLICY "staff_select_schedule_templates"
ON schedule_templates
FOR SELECT
TO authenticated
USING (
  is_staff_in_school(school_id)
);

COMMENT ON POLICY "staff_select_schedule_templates" ON schedule_templates IS 
'All staff can view schedule templates in their school';

COMMIT;

-- Verification queries
DO $$
BEGIN
  RAISE NOTICE '✅ RLS policies updated successfully';
  RAISE NOTICE 'All staff roles now have appropriate access to dashboard data';
  RAISE NOTICE 'Roles with access: teacher, principal, vice_principal, admin, attendance_officer, student_affairs';
END $$;
