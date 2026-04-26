-- Student Affairs User Creation - READY TO RUN
-- School UUID: 550e8400-e29b-41d4-a716-446655440000

-- STEP 1: Create auth user in Supabase Dashboard FIRST
-- Go to: Authentication > Users > Add user > Create new user
-- Email: maryam.balushi@school.om
-- Password: teacher123
-- Auto Confirm User: YES
-- Then COPY THE UUID and replace 'PASTE_AUTH_UUID_HERE' below

-- STEP 2: Run RLS policies (if not already done)
CREATE POLICY IF NOT EXISTS "student_affairs_select_students"
ON students FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND students.school_id = users.school_id
  )
);

CREATE POLICY IF NOT EXISTS "student_affairs_select_classes"
ON classes FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND classes.school_id = users.school_id
  )
);

-- STEP 3: Create user record (replace PASTE_AUTH_UUID_HERE with actual UUID from step 1)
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
  'PASTE_AUTH_UUID_HERE'::UUID,  -- ⚠️ REPLACE THIS with auth user UUID
  'maryam.balushi@school.om',
  'student_affairs',
  '550e8400-e29b-41d4-a716-446655440000',  -- ✅ Your school UUID
  'مريم البلوشي',
  'Maryam Al-Balushi',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'student_affairs',
  school_id = '550e8400-e29b-41d4-a716-446655440000',
  full_name_ar = 'مريم البلوشي',
  full_name_en = 'Maryam Al-Balushi',
  updated_at = NOW();

-- STEP 4: Verify
SELECT 
  u.id,
  u.email,
  u.role,
  u.school_id,
  u.full_name_ar,
  COUNT(s.id) as accessible_students
FROM users u
LEFT JOIN students s ON s.school_id = u.school_id
WHERE u.email = 'maryam.balushi@school.om'
GROUP BY u.id, u.email, u.role, u.school_id, u.full_name_ar;

-- Expected output:
-- - User details with role = 'student_affairs'
-- - accessible_students > 0 (if you have students in this school)

-- STEP 5: Test login
-- Go to login page
-- Email: maryam.balushi@school.om
-- Password: teacher123
-- Should redirect to /dashboard/student-affairs
