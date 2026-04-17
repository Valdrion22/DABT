-- ============================================================================
-- SIMPLE FIX: Link Mohammed Al-Balushi's auth user to teacher record
-- ============================================================================

-- Step 1: Find Mohammed's auth user ID
SELECT 
  'Mohammed Auth User' as info,
  au.id as auth_user_id,
  au.email
FROM auth.users au
WHERE au.email LIKE '%mohammed%' 
  AND (au.email LIKE '%balushi%' OR au.email LIKE '%salem%')
LIMIT 1;

-- Step 2: Find Mohammed's teacher record
SELECT 
  'Mohammed Teacher Record' as info,
  id as teacher_id,
  user_id,
  full_name_en,
  full_name_ar
FROM teachers
WHERE id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;

-- Step 3: Link them together
-- Update the teachers table to set user_id
UPDATE teachers
SET user_id = (
  SELECT au.id
  FROM auth.users au
  WHERE au.email LIKE '%mohammed%' 
    AND (au.email LIKE '%balushi%' OR au.email LIKE '%salem%')
  LIMIT 1
)
WHERE id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;

-- Step 4: Verify the link
SELECT 
  'Verification' as info,
  t.id as teacher_id,
  t.user_id,
  t.full_name_en,
  au.email,
  CASE 
    WHEN t.user_id IS NOT NULL THEN '✅ Linked'
    ELSE '❌ Not Linked'
  END as status
FROM teachers t
LEFT JOIN auth.users au ON t.user_id = au.id
WHERE t.id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;
