-- ============================================================================
-- FINAL FIX: Link Mohammed Al-Balushi
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Step 1: Check current state
SELECT 
  '=== BEFORE UPDATE ===' as step,
  t.id as teacher_id,
  t.user_id as teacher_user_id,
  t.full_name_en,
  au.id as auth_user_id,
  au.email
FROM teachers t
LEFT JOIN auth.users au ON au.email = 'mohammed.balushi@school.om'
WHERE t.id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;

-- Step 2: Link the teacher record to the auth user
UPDATE teachers
SET user_id = (
  SELECT id 
  FROM auth.users 
  WHERE email = 'mohammed.balushi@school.om'
  LIMIT 1
)
WHERE id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;

-- Step 3: Verify the update
SELECT 
  '=== AFTER UPDATE ===' as step,
  t.id as teacher_id,
  t.user_id as teacher_user_id,
  t.full_name_en,
  au.id as auth_user_id,
  au.email,
  CASE 
    WHEN t.user_id = au.id THEN '✅ LINKED SUCCESSFULLY'
    WHEN t.user_id IS NULL THEN '❌ user_id is NULL'
    ELSE '⚠️ Mismatch'
  END as status
FROM teachers t
LEFT JOIN auth.users au ON au.email = 'mohammed.balushi@school.om'
WHERE t.id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;

-- Step 4: Check if auth user exists
SELECT 
  '=== AUTH USER CHECK ===' as step,
  id,
  email,
  created_at,
  CASE 
    WHEN id IS NOT NULL THEN '✅ User exists'
    ELSE '❌ User not found'
  END as status
FROM auth.users
WHERE email = 'mohammed.balushi@school.om';

-- Step 5: Show all teacher linkages
SELECT 
  '=== ALL TEACHERS ===' as step,
  t.full_name_en,
  t.id as teacher_id,
  t.user_id,
  au.email,
  CASE 
    WHEN t.user_id IS NOT NULL AND au.id IS NOT NULL THEN '✅ Linked'
    WHEN t.user_id IS NULL THEN '⚠️ No user_id'
    ELSE '❌ User not found'
  END as status
FROM teachers t
LEFT JOIN auth.users au ON t.user_id = au.id
WHERE t.school_id = '550e8400-e29b-41d4-a716-446655440000'::uuid
ORDER BY t.full_name_en;
