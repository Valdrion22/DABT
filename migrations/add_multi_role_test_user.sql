-- Add Multi-Role Test User
-- Creates a test user with both teacher and student_affairs roles

BEGIN;

-- Find a test teacher user (or create one if needed)
-- This example assumes you have a teacher user already

-- Example: Update an existing teacher to have multiple roles
-- Replace 'teacher@school.om' with your actual test user email

DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Find user by email
  SELECT id INTO v_user_id
  FROM users
  WHERE email = 'teacher@school.om'
  LIMIT 1;

  IF v_user_id IS NOT NULL THEN
    -- Add student_affairs role to this teacher
    UPDATE users
    SET 
      roles = ARRAY['teacher', 'student_affairs']::user_role[],
      active_role = 'teacher'
    WHERE id = v_user_id;

    RAISE NOTICE 'Updated user % with multiple roles', v_user_id;
  ELSE
    RAISE NOTICE 'User not found. Please update the email in this migration.';
  END IF;
END $$;

-- Verify the change
SELECT 
  id,
  email,
  full_name_ar,
  role as old_role_column,
  roles as available_roles,
  active_role
FROM users
WHERE email = 'teacher@school.om';

COMMIT;

-- Instructions:
-- 1. Update the email 'teacher@school.om' to match your test user
-- 2. Run this migration
-- 3. Login as that user
-- 4. You should see the role switcher in the mobile nav
-- 5. Click it to switch between teacher and student_affairs roles
