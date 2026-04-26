-- Create test absence officer user
-- Run this migration to add Salim Al-Rashidi as absence officer

-- Step 1: Create auth user (if not exists)
-- NOTE: You must create the auth user manually in Supabase Dashboard first:
-- 1. Go to Authentication > Users
-- 2. Click "Add user" > "Create new user"
-- 3. Email: salim.rashidi@school.om
-- 4. Password: teacher123 (or your TEST_TEACHER_PASSWORD)
-- 5. Auto Confirm User: YES
-- 6. Copy the generated UUID

-- Step 2: Insert into users table (replace YOUR_AUTH_UUID with actual UUID from step 1)
-- Also replace YOUR_SCHOOL_ID with your actual school ID

DO $$
DECLARE
  v_auth_user_id UUID;
  v_school_id BIGINT;
BEGIN
  -- Try to find existing auth user by email
  SELECT id INTO v_auth_user_id
  FROM auth.users
  WHERE email = 'salim.rashidi@school.om'
  LIMIT 1;

  -- Get first school ID (or specify your school ID)
  SELECT id INTO v_school_id
  FROM schools
  ORDER BY id
  LIMIT 1;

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
      'salim.rashidi@school.om',
      'absence_officer',
      v_school_id,
      'سالم الراشدي',
      'Salim Al-Rashidi',
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = 'absence_officer',
      full_name_ar = 'سالم الراشدي',
      full_name_en = 'Salim Al-Rashidi',
      updated_at = NOW();

    RAISE NOTICE 'Absence officer user created/updated successfully';
    RAISE NOTICE 'Auth User ID: %', v_auth_user_id;
    RAISE NOTICE 'School ID: %', v_school_id;
  ELSE
    IF v_auth_user_id IS NULL THEN
      RAISE EXCEPTION 'Auth user not found. Please create auth user first in Supabase Dashboard.';
    END IF;
    IF v_school_id IS NULL THEN
      RAISE EXCEPTION 'No school found. Please create a school first.';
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
  u.full_name_en,
  s.name_ar as school_name_ar,
  s.name_en as school_name_en
FROM users u
LEFT JOIN schools s ON u.school_id = s.id
WHERE u.email = 'salim.rashidi@school.om';
