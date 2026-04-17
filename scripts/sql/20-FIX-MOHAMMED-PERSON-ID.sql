-- ============================================================================
-- FIX MOHAMMED AL-BALUSHI'S PERSON_ID LINKAGE
-- This fixes the "teacherId: undefined" issue
-- ============================================================================

-- PROBLEM: The users table has person_id as INTEGER, but we're using UUIDs for teachers
-- SOLUTION: We need to use the teacher's UUID as the personId in the session

-- Step 1: Check current state
SELECT 
  'Current State' as info,
  au.email,
  u.id as user_id,
  u.person_id,
  u.role,
  t.id as teacher_uuid,
  t.full_name_en
FROM auth.users au
JOIN users u ON au.id = u.id
LEFT JOIN teachers t ON t.user_id = u.id
WHERE au.email LIKE '%mohammed%' AND au.email LIKE '%balushi%';

-- Step 2: Check teachers table for Mohammed
SELECT 
  id as teacher_uuid,
  user_id,
  full_name_en,
  full_name_ar,
  email,
  school_id
FROM teachers
WHERE full_name_en ILIKE '%Mohammed%' AND full_name_en ILIKE '%Balushi%'
   OR id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23';

-- Step 3: Update teachers table to link user_id
-- This creates the bidirectional link between auth.users and teachers
UPDATE teachers
SET user_id = (
  SELECT au.id
  FROM auth.users au
  WHERE au.email LIKE '%mohammed%balushi%' 
     OR au.email LIKE '%mohammed.salem%'
     OR au.raw_user_meta_data->>'full_name_en' ILIKE '%Mohammed%Balushi%'
  LIMIT 1
)
WHERE id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND user_id IS NULL;

-- Step 4: Update users table person_id to use a hash of the teacher UUID
-- Since person_id is INTEGER, we'll use a hash of the UUID
UPDATE users
SET person_id = (
  SELECT ('x' || substring(md5(t.id::text) from 1 for 8))::bit(32)::int
  FROM teachers t
  WHERE t.user_id = users.id
  LIMIT 1
)
WHERE id IN (
  SELECT au.id
  FROM auth.users au
  WHERE au.email LIKE '%mohammed%balushi%' 
     OR au.email LIKE '%mohammed.salem%'
);

-- Alternative simpler approach: Just use a fixed person_id
-- UPDATE users
-- SET person_id = 2003
-- WHERE id IN (
--   SELECT au.id
--   FROM auth.users au
--   WHERE au.email LIKE '%mohammed%balushi%'
-- );

-- Step 5: Verify the linkage
SELECT 
  'After Update' as info,
  au.email,
  u.id as user_id,
  u.person_id,
  u.role,
  t.id as teacher_uuid,
  t.user_id as teacher_user_id,
  t.full_name_en,
  CASE 
    WHEN t.user_id = u.id THEN '✅ Linked'
    ELSE '❌ Not Linked'
  END as linkage_status
FROM auth.users au
JOIN users u ON au.id = u.id
LEFT JOIN teachers t ON t.id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
WHERE au.email LIKE '%mohammed%balushi%' OR au.email LIKE '%mohammed.salem%';

-- Step 6: Show all teacher linkages
SELECT 
  t.full_name_en,
  t.id as teacher_uuid,
  t.user_id as teacher_user_id,
  u.person_id,
  au.email,
  CASE 
    WHEN t.user_id IS NOT NULL AND t.user_id = u.id THEN '✅ Linked'
    WHEN t.user_id IS NULL THEN '⚠️ No user_id'
    ELSE '❌ Mismatch'
  END as status
FROM teachers t
LEFT JOIN users u ON t.user_id = u.id
LEFT JOIN auth.users au ON u.id = au.id
WHERE t.school_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY t.full_name_en;
