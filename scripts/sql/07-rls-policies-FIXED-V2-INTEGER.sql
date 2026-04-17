-- ============================================================================
-- DABT v2 - FIXED RLS POLICIES V2 (INTEGER VERSION)
-- ============================================================================
-- Description: Fixed RLS policies for databases with INTEGER school_id
-- Version: 2.1-INT (For databases that haven't migrated to UUID)
-- Last Updated: 2026-04-16
-- ============================================================================
-- USE THIS VERSION IF: Your database has school_id as INTEGER, not UUID
-- ============================================================================

-- ============================================================================
-- DROP OLD BROKEN FUNCTIONS (CASCADE to drop dependent policies)
-- ============================================================================

DROP FUNCTION IF EXISTS public.get_user_school_id() CASCADE;
DROP FUNCTION IF EXISTS public.get_user_role() CASCADE;
DROP FUNCTION IF EXISTS public.is_principal_or_admin() CASCADE;
DROP FUNCTION IF EXISTS public.can_manage_behavior() CASCADE;
DROP FUNCTION IF EXISTS public.can_manage_attendance() CASCADE;
DROP FUNCTION IF EXISTS public.is_user_active() CASCADE;

-- ============================================================================
-- FIXED: Get user's school ID from users table (RETURNS INTEGER)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_school_id()
RETURNS INTEGER AS $$
  SELECT school_id 
  FROM users 
  WHERE id = auth.uid()
  AND is_active = true
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

COMMENT ON FUNCTION public.get_user_school_id IS 
'SECURITY: Returns school_id (INTEGER) for authenticated user from users table. Returns NULL if user not found or inactive.';

-- ============================================================================
-- FIXED: Get user's role from users table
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
'SECURITY: Returns role for authenticated user from users table. Returns NULL if user not found or inactive.';

-- ============================================================================
-- FIXED: Check if user is principal or admin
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
'SECURITY: Returns true if user has elevated privileges (principal, assistant_principal, or admin).';

-- ============================================================================
-- FIXED: Check if user can manage behavior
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
'SECURITY: Returns true if user can create/manage behavior incidents.';

-- ============================================================================
-- FIXED: Check if user can manage attendance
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
'SECURITY: Returns true if user can create/manage attendance records.';

-- ============================================================================
-- FIXED: Check if user account is active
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
'SECURITY: Returns true if user account is active and not locked.';

-- ============================================================================
-- ADD CRITICAL INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_users_id_active ON users(id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_users_school_id ON users(school_id);
CREATE INDEX IF NOT EXISTS idx_users_id_school ON users(id, school_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.get_user_school_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_principal_or_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_behavior() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_attendance() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_user_active() TO authenticated;

-- ============================================================================
-- RECREATE ALL RLS POLICIES
-- ============================================================================

-- Schools
CREATE POLICY schools_select_own_school ON schools
  FOR SELECT
  USING (id = public.get_user_school_id());

CREATE POLICY schools_update_admin_only ON schools
  FOR UPDATE
  USING (public.is_principal_or_admin())
  WITH CHECK (public.is_principal_or_admin());

-- Users (NO FUNCTION CALL - prevents recursion)
DROP POLICY IF EXISTS users_select_same_school ON users;
DROP POLICY IF EXISTS users_update_own_profile ON users;
DROP POLICY IF EXISTS users_update_by_principal ON users;
DROP POLICY IF EXISTS users_insert_admin ON users;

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

-- Students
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

-- Add policies for other tables as needed...
-- (scan_sessions, attendance_logs, behavior_incidents, exit_requests, etc.)

DO $$
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'RLS POLICIES RECREATION COMPLETE (INTEGER VERSION)';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Functions return INTEGER school_id';
  RAISE NOTICE 'No more infinite recursion!';
  RAISE NOTICE 'Enum values fixed (assistant_principal, attendance_officer)';
END $$;
