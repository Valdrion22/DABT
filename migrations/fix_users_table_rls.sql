-- Fix Users Table RLS Policies
-- 
-- Issue: Users cannot read their own profile from the users table
-- This causes the scanner page to show "Unable to load your account"
--
-- Solution: Add RLS policies that allow:
-- 1. Users to read their own profile
-- 2. Users to read profiles of other users in their school (for teacher/staff lookups)

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can read profiles in their school" ON users;
DROP POLICY IF EXISTS "Service role has full access" ON users;

-- Enable RLS on users table (if not already enabled)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy 1: Users can read their own profile
-- This is essential for authentication and profile loading
CREATE POLICY "Users can read own profile"
ON users
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Policy 2: Users can read profiles of other users in their school
-- This allows teachers to see other teachers, staff to see students, etc.
CREATE POLICY "Users can read profiles in their school"
ON users
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id 
    FROM users 
    WHERE id = auth.uid()
  )
);

-- Policy 3: Service role has full access (for admin operations)
CREATE POLICY "Service role has full access"
ON users
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Verify policies were created
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public' 
  AND tablename = 'users'
ORDER BY policyname;
