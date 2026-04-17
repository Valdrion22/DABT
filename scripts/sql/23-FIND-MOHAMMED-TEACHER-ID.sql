-- ============================================================================
-- FIND MOHAMMED'S ACTUAL TEACHER ID
-- ============================================================================

-- Step 1: Find all teachers with their IDs
SELECT 
  id,
  user_id,
  full_name_en,
  full_name_ar,
  email,
  school_id
FROM teachers
WHERE full_name_en ILIKE '%Mohammed%' 
   OR full_name_ar LIKE '%محمد%'
ORDER BY full_name_en;

-- Step 2: Find Mohammed Al-Balushi specifically
SELECT 
  id,
  user_id,
  full_name_en,
  full_name_ar,
  email
FROM teachers
WHERE (full_name_en ILIKE '%Mohammed%' AND full_name_en ILIKE '%Balushi%')
   OR (full_name_en ILIKE '%Mohammed Salem%')
   OR (full_name_ar LIKE '%محمد%' AND full_name_ar LIKE '%البلوشي%');

-- Step 3: Check auth users for Mohammed
SELECT 
  id as auth_user_id,
  email,
  raw_user_meta_data->>'full_name_en' as name_en,
  raw_user_meta_data->>'full_name_ar' as name_ar
FROM auth.users
WHERE email LIKE '%mohammed%' 
  AND (email LIKE '%balushi%' OR email LIKE '%salem%');

-- Step 4: Show the linkage status
SELECT 
  t.id as teacher_id,
  t.user_id as teacher_user_id,
  t.full_name_en,
  au.id as auth_user_id,
  au.email,
  CASE 
    WHEN t.user_id = au.id THEN '✅ Linked'
    WHEN t.user_id IS NULL THEN '⚠️ No user_id'
    ELSE '❌ Mismatch'
  END as status
FROM teachers t
LEFT JOIN auth.users au ON t.user_id = au.id
WHERE t.full_name_en ILIKE '%Mohammed%Balushi%'
   OR t.full_name_en ILIKE '%Mohammed Salem%';
