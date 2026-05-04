-- Create test student affairs user
-- Run this migration to add Maryam Al-Balushi as student affairs officer

-- Step 1: Create auth user (if not exists)
-- NOTE: You must create the auth user manually in Supabase Dashboard first:
-- 1. Go to Authentication > Users
-- 2. Click "Add user" > "Create new user"
-- 3. Email: maryam.balushi@school.om
-- 4. Password: teacher123 (or your TEST_TEACHER_PASSWORD)
-- 5. Auto Confirm User: YES
-- 6. Copy the generated UUID

-- Step 2: Insert into users table (replace YOUR_AUTH_UUID with actual UUID from step 1)
-- Also replace YOUR_SCHOOL_ID with your actual school ID

DO $$
DECLARE
  v_auth_user_id UUID;
  v_school_id TEXT; -- Changed from BIGINT to TEXT (UUID)
BEGIN
  -- Try to find existing auth user by email
  SELECT id INTO v_auth_user_id
  FROM auth.users
  WHERE email = 'maryam.balushi@school.om'
  LIMIT 1;

  -- Get first school ID (or specify your school ID)
  -- NOTE: Adjust this query based on your actual schools table structure
  -- If schools.id is UUID, use: SELECT id::TEXT INTO v_school_id
  -- If you don't have a schools table, manually set: v_school_id := 'YOUR_SCHOOL_UUID';
  
  -- Option 1: If you have a schools table with UUID id
  -- SELECT id::TEXT INTO v_school_id FROM schools ORDER BY created_at LIMIT 1;
  
  -- Option 2: Manual assignment (replace with your actual school UUID)
  v_school_id := '550e8400-e29b-41d4-a716-446655440000'; -- REPLACE THIS

  -- Only proceed if auth user exists
  IF v_auth_user_id IS NOT NULL AND v_school_id IS NOT NULL THEN
    -- Insert into users table if not exists
    INSERT INTO users (
      id,
      email,
      role,
      school_id,
      full_name_ar,
      full_name_en,
      created_at,
      updated_at
    )
    VALUES (
      v_auth_user_id,
      'maryam.balushi@school.om',
      'student_affairs',
      v_school_id,
      'مريم البلوشي',
      'Maryam Al-Balushi',
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = 'student_affairs',
      full_name_ar = 'مريم البلوشي',
      full_name_en = 'Maryam Al-Balushi',
      updated_at = NOW();

    RAISE NOTICE 'Student affairs user created/updated successfully';
    RAISE NOTICE 'Auth User ID: %', v_auth_user_id;
    RAISE NOTICE 'School ID: %', v_school_id;
  ELSE
    IF v_auth_user_id IS NULL THEN
      RAISE EXCEPTION 'Auth user not found. Please create auth user first in Supabase Dashboard.';
    END IF;
    IF v_school_id IS NULL THEN
      RAISE EXCEPTION 'No school found. Please set v_school_id manually in the migration.';
    END IF;
  END IF;
END $$;

-- Verify the user was created
SELECT 
  u.id,
  u.email,
  u.role,
  u.school_id,
  u.full_name_ar,
  u.full_name_en
FROM users u
WHERE u.email = 'maryam.balushi@school.om';
