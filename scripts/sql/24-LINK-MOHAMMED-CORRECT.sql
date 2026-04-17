-- ============================================================================
-- CORRECT FIX: Link Mohammed Al-Balushi (using correct ID types)
-- ============================================================================

-- Step 1: Find Mohammed's teacher record (id is INTEGER)
SELECT 
  '=== Mohammed Teacher Record ===' as step,
  id as teacher_id,
  user_id,
  full_name_en,
  full_name_ar,
  email
FROM teachers
WHERE full_name_en ILIKE '%Mohammed%Balushi%'
   OR full_name_en ILIKE '%Mohammed Salem%'
   OR email LIKE '%mohammed.balushi%';

-- Step 2: Find Mohammed's auth user
SELECT 
  '=== Mohammed Auth User ===' as step,
  id as auth_user_id,
  email
FROM auth.users
WHERE email = 'mohammed.balushi@school.om';

-- Step 3: Link them (UPDATE teachers.user_id with auth.users.id)
UPDATE teachers
SET user_id = (
  SELECT id 
  FROM auth.users 
  WHERE email = 'mohammed.balushi@school.om'
  LIMIT 1
)
WHERE (full_name_en ILIKE '%Mohammed%Balushi%' 
       OR full_name_en ILIKE '%Mohammed Salem%'
       OR email LIKE '%mohammed.balushi%')
  AND user_id IS NULL;  -- Only update if not already linked

-- Step 4: Verify the link
SELECT 
  '=== Verification ===' as step,
  t.id as teacher_id,
  t.user_id as teacher_user_id,
  t.full_name_en,
  au.id as auth_user_id,
  au.email,
  CASE 
    WHEN t.user_id = au.id THEN '✅ SUCCESSFULLY LINKED'
    WHEN t.user_id IS NULL THEN '❌ user_id is NULL'
    ELSE '⚠️ Mismatch'
  END as status
FROM teachers t
LEFT JOIN auth.users au ON au.email = 'mohammed.balushi@school.om'
WHERE t.full_name_en ILIKE '%Mohammed%Balushi%'
   OR t.full_name_en ILIKE '%Mohammed Salem%';

-- Step 5: Show all teachers' linkage status
SELECT 
  '=== All Teachers Status ===' as step,
  t.id as teacher_id,
  t.full_name_en,
  t.user_id,
  au.email,
  CASE 
    WHEN t.user_id IS NOT NULL AND au.id IS NOT NULL THEN '✅ Linked'
    WHEN t.user_id IS NULL THEN '⚠️ No user_id'
    ELSE '❌ User not found'
  END as status
FROM teachers t
LEFT JOIN auth.users au ON t.user_id = au.id
ORDER BY t.full_name_en;
