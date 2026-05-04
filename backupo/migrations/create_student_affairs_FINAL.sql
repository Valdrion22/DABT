-- Student Affairs User Creation - FINAL
-- Auth UUID: 04911053-66d9-4e95-b1c8-f4324d43eb86
-- School UUID: 550e8400-e29b-41d4-a716-446655440000

-- Step 1: Create RLS policy for students table
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "student_affairs_select_students" ON students;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

CREATE POLICY "student_affairs_select_students"
ON students FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND students.school_id = users.school_id
  )
);

-- Step 2: Create user record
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
  '04911053-66d9-4e95-b1c8-f4324d43eb86'::UUID,
  'maryam.balushi@school.om',
  'student_affairs',
  '550e8400-e29b-41d4-a716-446655440000',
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

-- Step 3: Verify
SELECT 
  u.id,
  u.email,
  u.role,
  u.school_id,
  u.full_name_ar,
  u.full_name_en,
  COUNT(s.id) as accessible_students
FROM users u
LEFT JOIN students s ON s.school_id = u.school_id
WHERE u.email = 'maryam.balushi@school.om'
GROUP BY u.id, u.email, u.role, u.school_id, u.full_name_ar, u.full_name_en;
