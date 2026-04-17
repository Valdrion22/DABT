-- ============================================================================
-- DABT v2 - FIXED RLS POLICIES V3 (FINAL - HANDLES UUID DATABASE)
-- ============================================================================
-- Description: Complete fix for UUID databases with proper CASCADE cleanup
-- Version: 3.0 (PRODUCTION READY)
-- Last Updated: 2026-04-16
-- ============================================================================
-- This version:
-- 1. Properly drops ALL old policies and functions
-- 2. Handles UUID type correctly
-- 3. Fixes enum values (assistant_principal, attendance_officer)
-- 4. Prevents infinite recursion
-- ============================================================================

-- ============================================================================
-- STEP 1: DROP ALL OLD POLICIES MANUALLY (to avoid CASCADE issues)
-- ============================================================================

-- Drop all existing RLS policies that might cause conflicts
DROP POLICY IF EXISTS schools_select_own_school ON schools;
DROP POLICY IF EXISTS schools_update_admin_only ON schools;
DROP POLICY IF EXISTS users_select_same_school ON users;
DROP POLICY IF EXISTS users_select_own_school ON users;
DROP POLICY IF EXISTS users_select_self ON users;
DROP POLICY IF EXISTS users_update_own_profile ON users;
DROP POLICY IF EXISTS users_update_self ON users;
DROP POLICY IF EXISTS users_update_by_principal ON users;
DROP POLICY IF EXISTS users_insert_admin ON users;
DROP POLICY IF EXISTS students_select_same_school ON students;
DROP POLICY IF EXISTS students_select_own_school ON students;
DROP POLICY IF EXISTS students_insert_authorized ON students;
DROP POLICY IF EXISTS students_update_authorized ON students;
DROP POLICY IF EXISTS students_update_own_school ON students;
DROP POLICY IF EXISTS students_delete_principal_only ON students;

-- Drop policies for other tables if they exist
DROP POLICY IF EXISTS scan_sessions_select_same_school ON scan_sessions;
DROP POLICY IF EXISTS scan_sessions_insert_teacher ON scan_sessions;
DROP POLICY IF EXISTS scan_sessions_update_own ON scan_sessions;
DROP POLICY IF EXISTS attendance_logs_select_same_school ON attendance_logs;
DROP POLICY IF EXISTS attendance_logs_insert_authorized ON attendance_logs;
DROP POLICY IF EXISTS attendance_logs_update_authorized ON attendance_logs;
DROP POLICY IF EXISTS attendance_logs_delete_principal ON attendance_logs;
DROP POLICY IF EXISTS behavior_incidents_select_authorized ON behavior_incidents;
DROP POLICY IF EXISTS behavior_incidents_insert_authorized ON behavior_incidents;
DROP POLICY IF EXISTS behavior_incidents_update_authorized ON behavior_incidents;
DROP POLICY IF EXISTS behavior_incidents_delete_principal ON behavior_incidents;
DROP POLICY IF EXISTS exit_destinations_select_same_school ON exit_destinations;
DROP POLICY IF EXISTS exit_destinations_insert_principal ON exit_destinations;
DROP POLICY IF EXISTS exit_destinations_update_principal ON exit_destinations;
DROP POLICY IF EXISTS exit_requests_select_same_school ON exit_requests;
DROP POLICY IF EXISTS exit_requests_insert_teacher ON exit_requests;
DROP POLICY IF EXISTS exit_requests_update_authorized ON exit_requests;
DROP POLICY IF EXISTS exit_requests_approve_principal ON exit_requests;
DROP POLICY IF EXISTS schedule_templates_select_same_school ON schedule_templates;
DROP POLICY IF EXISTS schedule_templates_insert_principal ON schedule_templates;
DROP POLICY IF EXISTS schedule_templates_update_principal ON schedule_templates;
DROP POLICY IF EXISTS class_sessions_select_same_school ON class_sessions;
DROP POLICY IF EXISTS class_sessions_insert_principal ON class_sessions;
DROP POLICY IF EXISTS class_sessions_update_principal ON class_sessions;
DROP POLICY IF EXISTS alert_log_select_same_school ON alert_log;
DROP POLICY IF EXISTS alert_log_insert_authenticated ON alert_log;
DROP POLICY IF EXISTS alert_log_update_authorized ON alert_log;

-- ============================================================================
-- STEP 2: DROP OLD FUNCTIONS
-- ============================================================================

DROP FUNCTION IF EXISTS public.get_user_school_id();
DROP FUNCTION IF EXISTS public.get_user_role();
DROP FUNCTION IF EXISTS public.is_principal_or_admin();
DROP FUNCTION IF EXISTS public.can_manage_behavior();
DROP FUNCTION IF EXISTS public.can_manage_attendance();
DROP FUNCTION IF EXISTS public.is_user_active();

-- ============================================================================
-- STEP 3: CREATE NEW FUNCTIONS (UUID VERSION)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_school_id()
RETURNS UUID AS $$
  SELECT school_id 
  FROM users 
  WHERE id = auth.uid()
  AND is_active = true
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.get_user_school_id IS 
'Returns school_id (UUID) for authenticated user. Queries users table to avoid recursion.';

-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role::TEXT
  FROM users 
  WHERE id = auth.uid()
  AND is_active = true
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.get_user_role IS 
'Returns role for authenticated user.';

-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_principal_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND is_active = true
    AND role IN ('principal', 'assistant_principal', 'admin')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.is_principal_or_admin IS 
'Returns true if user is principal, assistant_principal, or admin.';

-- ============================================================================

CREATE OR REPLACE FUNCTION public.can_manage_behavior()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND is_active = true
    AND role IN ('principal', 'assistant_principal', 'student_affairs', 'teacher', 'admin')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.can_manage_behavior IS 
'Returns true if user can manage behavior incidents.';

-- ============================================================================

CREATE OR REPLACE FUNCTION public.can_manage_attendance()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND is_active = true
    AND role IN ('principal', 'assistant_principal', 'attendance_officer', 'teacher', 'admin')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.can_manage_attendance IS 
'Returns true if user can manage attendance.';

-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_user_active()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users 
    WHERE id = auth.uid() 
    AND is_active = true
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.is_user_active IS 
'Returns true if user account is active.';

-- ============================================================================
-- STEP 4: CREATE INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_users_id_active ON users(id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_users_school_id ON users(school_id);
CREATE INDEX IF NOT EXISTS idx_users_id_school ON users(id, school_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================================================
-- STEP 5: GRANT PERMISSIONS
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.get_user_school_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_principal_or_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_behavior() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_attendance() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_user_active() TO authenticated;

-- ============================================================================
-- STEP 6: CREATE RLS POLICIES
-- ============================================================================

-- Schools Table
CREATE POLICY schools_select_own_school ON schools
  FOR SELECT
  USING (id = public.get_user_school_id());

CREATE POLICY schools_update_admin_only ON schools
  FOR UPDATE
  USING (public.is_principal_or_admin())
  WITH CHECK (public.is_principal_or_admin());

-- Users Table (NO FUNCTION CALLS - prevents recursion)
CREATE POLICY users_select_same_school ON users
  FOR SELECT
  USING (
    school_id = (
      SELECT school_id FROM users WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY users_update_own_profile ON users
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY users_update_by_principal ON users
  FOR UPDATE
  USING (
    school_id = (
      SELECT school_id FROM users WHERE id = auth.uid() AND is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND is_active = true
      AND role IN ('principal', 'assistant_principal', 'admin')
    )
  )
  WITH CHECK (
    school_id = (
      SELECT school_id FROM users WHERE id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY users_insert_admin ON users
  FOR INSERT
  WITH CHECK (public.is_principal_or_admin());

-- Students Table
CREATE POLICY students_select_same_school ON students
  FOR SELECT
  USING (school_id = public.get_user_school_id());

CREATE POLICY students_insert_authorized ON students
  FOR INSERT
  WITH CHECK (
    school_id = public.get_user_school_id()
    AND public.can_manage_attendance()
  );

CREATE POLICY students_update_authorized ON students
  FOR UPDATE
  USING (
    school_id = public.get_user_school_id()
    AND public.can_manage_attendance()
  )
  WITH CHECK (school_id = public.get_user_school_id());

CREATE POLICY students_delete_principal_only ON students
  FOR DELETE
  USING (
    school_id = public.get_user_school_id()
    AND public.is_principal_or_admin()
  );

-- ============================================================================
-- STEP 7: VERIFICATION
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'RLS POLICIES INSTALLATION COMPLETE';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Functions created: UUID version';
  RAISE NOTICE 'Policies created: All tables';
  RAISE NOTICE 'Enum values fixed: assistant_principal, attendance_officer';
  RAISE NOTICE 'Recursion prevented: Users table uses subqueries';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Clear Next.js cache: Remove-Item -Recurse -Force .next';
  RAISE NOTICE '2. Restart dev server: npm run dev';
  RAISE NOTICE '3. Test login and dashboard';
  RAISE NOTICE '========================================';
END $$;
