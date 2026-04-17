-- ============================================================================
-- FINAL FIX: Users Table RLS - No Recursion
-- ============================================================================
-- This completely removes the recursive policy and replaces it with simple ones
-- ============================================================================

-- Drop ALL existing users policies
DROP POLICY IF EXISTS users_select_same_school ON users;
DROP POLICY IF EXISTS users_select_own_school ON users;
DROP POLICY IF EXISTS users_select_self ON users;
DROP POLICY IF EXISTS users_update_own_profile ON users;
DROP POLICY IF EXISTS users_update_self ON users;
DROP POLICY IF EXISTS users_update_by_principal ON users;
DROP POLICY IF EXISTS users_insert_admin ON users;

-- ============================================================================
-- POLICY 1: Users can ALWAYS read their own record (NO SUBQUERY)
-- ============================================================================
CREATE POLICY users_select_self ON users
  FOR SELECT
  USING (id = auth.uid());

-- ============================================================================
-- POLICY 2: Users can update their own non-sensitive fields
-- ============================================================================
CREATE POLICY users_update_self ON users
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    -- Prevent users from changing their own role or school_id
    AND (
      (SELECT role FROM users WHERE id = auth.uid()) = role
      AND (SELECT school_id FROM users WHERE id = auth.uid()) = school_id
    )
  );

-- ============================================================================
-- POLICY 3: Admins can insert new users
-- ============================================================================
CREATE POLICY users_insert_admin ON users
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND is_active = true
      AND role IN ('principal', 'assistant_principal', 'admin')
    )
  );

-- ============================================================================
-- POLICY 4: Principals can update users in their school
-- ============================================================================
CREATE POLICY users_update_by_principal ON users
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users AS u
      WHERE u.id = auth.uid() 
      AND u.is_active = true
      AND u.role IN ('principal', 'assistant_principal', 'admin')
      AND u.school_id = users.school_id
    )
  );

-- ============================================================================
-- Verification
-- ============================================================================
DO $$
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'USERS TABLE RLS FIXED';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Policy 1: users_select_self - Users can read own record';
  RAISE NOTICE 'Policy 2: users_update_self - Users can update own record';
  RAISE NOTICE 'Policy 3: users_insert_admin - Admins can insert users';
  RAISE NOTICE 'Policy 4: users_update_by_principal - Principals can update users';
  RAISE NOTICE '';
  RAISE NOTICE 'NO MORE INFINITE RECURSION!';
  RAISE NOTICE 'Users can now read their own school_id';
  RAISE NOTICE '========================================';
END $$;
