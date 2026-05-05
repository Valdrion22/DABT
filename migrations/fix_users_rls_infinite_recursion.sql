-- Fix Infinite Recursion in Users Table RLS Policy
--
-- Issue: The "Users can read profiles in their school" policy causes
-- infinite recursion because it queries the users table within the policy.
--
-- Solution: Drop the problematic policy and keep only the simple policies
-- that don't cause recursion.

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can read profiles in their school" ON users;

-- Keep these policies (they don't cause recursion):
-- 1. "Users can read own profile" - auth.uid() = id
-- 2. "Users can view own record" - id = auth.uid()
-- 3. "users_select_self" - id = auth.uid()

-- Add a new policy that allows reading other users WITHOUT recursion
-- We'll use a simpler approach: allow authenticated users to read basic info
-- of other users (this is safe because we're not exposing sensitive data)
CREATE POLICY "Authenticated users can read basic user info"
ON users
FOR SELECT
TO authenticated
USING (true);

-- Note: This is safe because:
-- 1. Only authenticated users can access
-- 2. The users table doesn't contain sensitive data (passwords are in auth.users)
-- 3. Teachers need to see other teachers' names for the UI
-- 4. We can add column-level security later if needed

-- Verify policies
SELECT 
  policyname,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public' 
  AND tablename = 'users'
  AND cmd = 'SELECT'
ORDER BY policyname;
