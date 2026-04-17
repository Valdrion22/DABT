-- ============================================================================
-- LINK MOHAMMED AL-BALUSHI'S USER TO TEACHER RECORD
-- This fixes the teacherId: undefined issue
-- ============================================================================

-- Step 1: Check current state
SELECT 
  'BEFORE UPDATE' as status,
  u.id as user_id,
  u.email,
  u.role,
  u.person_id,
  u.school_id,
  t.id as teacher_id,
  t.full_name_en,
  t.full_name_ar
FROM auth.users au
LEFT JOIN users u ON au.id = u.id
LEFT JOIN teachers t ON t.full_name_en ILIKE '%Mohammed%Balushi%' OR t.full_name_en ILIKE '%Mohammed Salem%'
WHERE au.email LIKE '%mohammed%balushi%' OR au.email LIKE '%mohammed.balushi%';

-- Step 2: Find Mohammed Al-Balushi's teacher record
SELECT 
  id as teacher_id,
  user_id,
  full_name_en,
  full_name_ar,
  email
FROM teachers
WHERE full_name_en ILIKE '%Mohammed%Balushi%' 
   OR full_name_en ILIKE '%Mohammed Salem%'
   OR full_name_ar LIKE '%محمد%البلوشي%'
   OR id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23';

-- Step 3: Find the auth user for Mohammed
SELECT 
  au.id as auth_user_id,
  au.email,
  au.raw_user_meta_data,
  u.id as users_table_id,
  u.person_id,
  u.role
FROM auth.users au
LEFT JOIN users u ON au.id = u.id
WHERE au.email LIKE '%mohammed%' 
  AND (au.email LIKE '%balushi%' OR au.email LIKE '%salem%');

-- Step 4: Update the users table to link person_id
-- Replace 'USER_ID_HERE' with the actual user ID from Step 3
-- This links the user to the teacher record

UPDATE users
SET person_id = (
  SELECT CAST(REPLACE(id::text, '-', '')::bit(128)::bigint AS INTEGER)
  FROM teachers
  WHERE id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  LIMIT 1
)
WHERE id IN (
  SELECT au.id
  FROM auth.users au
  WHERE au.email LIKE '%mohammed%balushi%' 
     OR au.email LIKE '%mohammed.salem%'
  LIMIT 1
);

-- Alternative: If the above doesn't work, use the teacher's UUID directly
-- This assumes person_id should be the teacher's UUID (not an integer)
-- Comment out the above UPDATE and use this instead:

-- UPDATE users
-- SET person_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid::text::bigint
-- WHERE id IN (
--   SELECT au.id
--   FROM auth.users au
--   WHERE au.email LIKE '%mohammed%balushi%' 
--      OR au.email LIKE '%mohammed.salem%'
--   LIMIT 1
-- );

-- Step 5: Verify the update
SELECT 
  'AFTER UPDATE' as status,
  u.id as user_id,
  u.email,
  u.role,
  u.person_id,
  u.school_id,
  t.id as teacher_id,
  t.full_name_en,
  t.full_name_ar
FROM users u
LEFT JOIN teachers t ON t.id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
WHERE u.email LIKE '%mohammed%balushi%' OR u.email LIKE '%mohammed.salem%';

-- Step 6: Show all teachers and their user linkage
SELECT 
  t.id as teacher_id,
  t.full_name_en,
  t.user_id,
  u.id as users_table_id,
  u.person_id,
  au.email
FROM teachers t
LEFT JOIN users u ON t.user_id = u.id
LEFT JOIN auth.users au ON u.id = au.id
WHERE t.school_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY t.full_name_en;
