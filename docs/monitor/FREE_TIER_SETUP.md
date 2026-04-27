-- Add monitor role for display-only access
-- Run this in Supabase SQL Editor

-- 1. Add monitor to user_role enum
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t 
    JOIN pg_enum e ON t.oid = e.enumtypid  
    WHERE t.typname = 'user_role' AND e.enumlabel = 'monitor'
  ) THEN
    ALTER TYPE user_role ADD VALUE 'monitor';
  END IF;
END $$;

-- 2. Create monitor user
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  role,
  aud
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'monitor@school.om',
  crypt('monitor123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  jsonb_build_object(
    'role', 'monitor',
    'school_id', (SELECT id FROM schools LIMIT 1), -- Replace with your school_id
    'person_id', NULL,
    'full_name_ar', 'شاشة المراقبة',
    'full_name_en', 'Monitor Display'
  ),
  NOW(),
  NOW(),
  'authenticated',
  'authenticated'
);

-- 3. Insert into users table
INSERT INTO users (
  id,
  school_id,
  email,
  username,
  full_name_ar,
  full_name_en,
  role,
  active
)
SELECT
  id,
  (raw_user_meta_data->>'school_id')::uuid,
  email,
  'monitor',
  'شاشة المراقبة',
  'Monitor Display',
  'monitor',
  true
FROM auth.users
WHERE email = 'monitor@school.om';

-- 4. RLS policies for monitor (read-only)
CREATE POLICY "monitor_read_exits"
ON exit_requests FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'role' = 'monitor'
  AND school_id::text = auth.jwt() ->> 'school_id'
);

CREATE POLICY "monitor_read_students"
ON students FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'role' = 'monitor'
  AND school_id::text = auth.jwt() ->> 'school_id'
);

CREATE POLICY "monitor_read_health_cards"
ON health_cards FOR SELECT
TO authenticated
USING (
  auth.jwt() ->> 'role' = 'monitor'
  AND school_id::text = auth.jwt() ->> 'school_id'
);

-- 5. Verify
SELECT 
  email,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'full_name_en' as name
FROM auth.users
WHERE email = 'monitor@school.om';

-- Should return:
-- email: monitor@school.om
-- role: monitor
-- name: Monitor Display
