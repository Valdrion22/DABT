-- Simple Student Affairs User Creation
-- This version just creates the users table record
-- You still need to create the auth user manually in Supabase Dashboard

-- INSTRUCTIONS:
-- 1. Go to Supabase Dashboard > Authentication > Users
-- 2. Click "Add user" > "Create new user"
-- 3. Email: maryam.balushi@school.om
-- 4. Password: teacher123
-- 5. Auto Confirm User: YES
-- 6. Copy the UUID that gets generated
-- 7. Replace 'YOUR_AUTH_USER_UUID' below with that UUID
-- 8. Replace 'YOUR_SCHOOL_UUID' below with your school's UUID
-- 9. Run this SQL

-- Insert student affairs user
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
  'YOUR_AUTH_USER_UUID'::UUID,  -- Replace with auth user UUID from step 6
  'maryam.balushi@school.om',
  'student_affairs',
  'YOUR_SCHOOL_UUID',  -- Replace with your school UUID
  'مريم البلوشي',
  'Maryam Al-Balushi',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'student_affairs',
  school_id = EXCLUDED.school_id,
  full_name_ar = 'مريم البلوشي',
  full_name_en = 'Maryam Al-Balushi',
  updated_at = NOW();

-- Verify
SELECT 
  id,
  email,
  role,
  school_id,
  full_name_ar,
  full_name_en
FROM users
WHERE email = 'maryam.balushi@school.om';
