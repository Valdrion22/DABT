-- ============================================================================
-- Add Policy for Users to Select Their Own Record
-- ============================================================================
-- This allows users to always read their own user record
-- Needed for getUserSchoolId() to work
-- ============================================================================

-- Drop existing policy if it exists
DROP POLICY IF EXISTS users_select_self ON users;

-- Create policy for users to select their own record
CREATE POLICY users_select_self ON users
  FOR SELECT
  USING (id = auth.uid());

-- Verify
DO $$
BEGIN
  RAISE NOTICE 'Policy created: users_select_self';
  RAISE NOTICE 'Users can now read their own record';
END $$;
