-- Add Multi-Role Support
-- Allows users to have multiple roles (e.g., teacher + student_affairs)
-- and switch between them dynamically

BEGIN;

-- Step 1: Add roles array column (stores all assigned roles)
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS roles user_role[] DEFAULT NULL;

-- Step 2: Add active_role column (tracks currently selected role)
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS active_role user_role DEFAULT NULL;

-- Step 3: Migrate existing data
-- Copy single role to both roles array and active_role
UPDATE users 
SET 
  roles = ARRAY[role]::user_role[],
  active_role = role
WHERE roles IS NULL;

-- Step 4: Add constraint - active_role must be in roles array
ALTER TABLE users 
  ADD CONSTRAINT check_active_role_in_roles 
  CHECK (active_role = ANY(roles));

-- Step 5: Add index for role queries
CREATE INDEX IF NOT EXISTS idx_users_roles 
  ON users USING GIN(roles);

CREATE INDEX IF NOT EXISTS idx_users_active_role 
  ON users(school_id, active_role) 
  WHERE is_active = true;

-- Step 6: Create function to switch active role
CREATE OR REPLACE FUNCTION switch_user_role(
  p_user_id UUID,
  p_new_role user_role
) RETURNS BOOLEAN AS $$
DECLARE
  v_roles user_role[];
BEGIN
  -- Get user's available roles
  SELECT roles INTO v_roles
  FROM users
  WHERE id = p_user_id;

  -- Check if new role is in available roles
  IF p_new_role = ANY(v_roles) THEN
    -- Update active role
    UPDATE users
    SET active_role = p_new_role
    WHERE id = p_user_id;
    
    RETURN TRUE;
  ELSE
    RETURN FALSE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 7: Update RLS policies to use active_role instead of role
-- Note: This is a template - actual policies should be updated per table

-- Example: Update users SELECT policy
DROP POLICY IF EXISTS "Users can view own record" ON users;
CREATE POLICY "Users can view own record" ON users
  FOR SELECT
  USING (id = auth.uid());

-- Example: Update users UPDATE policy (prevent role escalation)
DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    -- Prevent changing these fields:
    AND roles = (SELECT roles FROM users WHERE id = auth.uid()) -- Roles cannot change via UPDATE
    AND school_id = (SELECT school_id FROM users WHERE id = auth.uid()) -- School cannot change
    AND person_id = (SELECT person_id FROM users WHERE id = auth.uid()) -- Person ID cannot change
  );

-- Step 8: Add comments
COMMENT ON COLUMN users.roles IS 'Array of all roles assigned to this user';
COMMENT ON COLUMN users.active_role IS 'Currently active role - must be one of roles array';
COMMENT ON FUNCTION switch_user_role IS 'Safely switch user active role - validates role is in users roles array';

-- Step 9: Grant execute permission on switch function
GRANT EXECUTE ON FUNCTION switch_user_role TO authenticated;

COMMIT;
