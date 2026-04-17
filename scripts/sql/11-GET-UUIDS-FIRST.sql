-- ============================================================================
-- GET UUIDs FROM AUTH USERS - ENHANCED VERSION
-- ============================================================================
-- Run this FIRST to check if auth users exist and get their UUIDs
-- ============================================================================

-- ============================================================================
-- STEP 1: Check if auth users exist
-- ============================================================================

SELECT 
  COUNT(*) as total_found,
  CASE 
    WHEN COUNT(*) = 0 THEN '❌ NO AUTH USERS FOUND! Create them first in Supabase Auth Dashboard'
    WHEN COUNT(*) < 6 THEN '⚠️ Only ' || COUNT(*) || ' users found. You need 6 users total.'
    WHEN COUNT(*) = 6 THEN '✅ All 6 auth users found! Scroll down to copy UUIDs.'
    ELSE '⚠️ More than 6 users found. Make sure you copy the correct ones.'
  END as status
FROM auth.users
WHERE email IN (
  'ahmed.harthi@school.om',
  'fatima.saeedi@school.om',
  'mohammed.balushi@school.om',
  'noura.shehhi@school.om',
  'saeed.maamari@school.om',
  'abdullah.hinai@school.om'
);

-- ============================================================================
-- STEP 2: View all auth users (if you need to check)
-- ============================================================================

SELECT 
  id as uuid,
  email,
  created_at,
  confirmed_at,
  CASE 
    WHEN email = 'ahmed.harthi@school.om' THEN '→ Teacher 1'
    WHEN email = 'fatima.saeedi@school.om' THEN '→ Teacher 2'
    WHEN email = 'mohammed.balushi@school.om' THEN '→ Teacher 3'
    WHEN email = 'noura.shehhi@school.om' THEN '→ Teacher 4'
    WHEN email = 'saeed.maamari@school.om' THEN '→ Teacher 5'
    WHEN email = 'abdullah.hinai@school.om' THEN '→ Principal'
  END as role
FROM auth.users
WHERE email IN (
  'ahmed.harthi@school.om',
  'fatima.saeedi@school.om',
  'mohammed.balushi@school.om',
  'noura.shehhi@school.om',
  'saeed.maamari@school.om',
  'abdullah.hinai@school.om'
)
ORDER BY email;

-- ============================================================================
-- STEP 3: Get formatted variable declarations (COPY THIS!)
-- ============================================================================
-- This formats the UUIDs ready to paste into your script

SELECT 
  CASE 
    WHEN email = 'ahmed.harthi@school.om' THEN 'v_teacher1_uuid UUID := ''' || id || '''; -- ahmed.harthi'
    WHEN email = 'fatima.saeedi@school.om' THEN 'v_teacher2_uuid UUID := ''' || id || '''; -- fatima.saeedi'
    WHEN email = 'mohammed.balushi@school.om' THEN 'v_teacher3_uuid UUID := ''' || id || '''; -- mohammed.balushi'
    WHEN email = 'noura.shehhi@school.om' THEN 'v_teacher4_uuid UUID := ''' || id || '''; -- noura.shehhi'
    WHEN email = 'saeed.maamari@school.om' THEN 'v_teacher5_uuid UUID := ''' || id || '''; -- saeed.maamari'
    WHEN email = 'abdullah.hinai@school.om' THEN 'v_principal_uuid UUID := ''' || id || '''; -- abdullah.hinai'
  END as formatted_declaration
FROM auth.users
WHERE email IN (
  'ahmed.harthi@school.om',
  'fatima.saeedi@school.om',
  'mohammed.balushi@school.om',
  'noura.shehhi@school.om',
  'saeed.maamari@school.om',
  'abdullah.hinai@school.om'
)
ORDER BY 
  CASE 
    WHEN email = 'ahmed.harthi@school.om' THEN 1
    WHEN email = 'fatima.saeedi@school.om' THEN 2
    WHEN email = 'mohammed.balushi@school.om' THEN 3
    WHEN email = 'noura.shehhi@school.om' THEN 4
    WHEN email = 'saeed.maamari@school.om' THEN 5
    WHEN email = 'abdullah.hinai@school.om' THEN 6
  END;

-- ============================================================================
-- INSTRUCTIONS:
-- ============================================================================
-- 1. Run this entire script in Supabase SQL Editor
-- 2. Check STEP 1 result:
--    - If "NO AUTH USERS FOUND": Go to Supabase Auth Dashboard and create them!
--      URL: https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/auth/users
--    - If "All 6 auth users found": Continue to step 3
-- 3. Copy the output from STEP 3 (the formatted declarations)
-- 4. Open: scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql
-- 5. Replace lines 6-11 with the copied declarations
-- 6. Run the main script!
-- ============================================================================

-- ============================================================================
-- IF YOU NEED TO CREATE AUTH USERS:
-- ============================================================================
-- Go to: https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/auth/users
-- Click "Add user" → "Create new user"
-- Create these 6 users (one by one):
--
-- 1. Email: ahmed.harthi@school.om       | Password: Teacher123!    | ☑ Auto Confirm
-- 2. Email: fatima.saeedi@school.om      | Password: Teacher123!    | ☑ Auto Confirm
-- 3. Email: mohammed.balushi@school.om   | Password: Teacher123!    | ☑ Auto Confirm
-- 4. Email: noura.shehhi@school.om       | Password: Teacher123!    | ☑ Auto Confirm
-- 5. Email: saeed.maamari@school.om      | Password: Teacher123!    | ☑ Auto Confirm
-- 6. Email: abdullah.hinai@school.om     | Password: Principal123!  | ☑ Auto Confirm
--
-- Then run this script again to get the UUIDs!
-- ============================================================================
