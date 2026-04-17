-- ============================================================================
-- VERIFY AUTH USERS EXIST
-- ============================================================================
-- This script checks which auth users exist and which are missing
-- ============================================================================

-- Check all auth users you have
SELECT 
  id,
  email,
  created_at,
  confirmed_at
FROM auth.users
ORDER BY created_at DESC;

-- ============================================================================
-- Check specifically for our 6 required users
-- ============================================================================

SELECT 
  email,
  CASE 
    WHEN EXISTS (SELECT 1 FROM auth.users WHERE auth.users.email = required.email) 
    THEN '✅ EXISTS'
    ELSE '❌ MISSING'
  END as status,
  (SELECT id FROM auth.users WHERE auth.users.email = required.email) as uuid
FROM (
  VALUES 
    ('ahmed.harthi@school.om'),
    ('fatima.saeedi@school.om'),
    ('mohammed.balushi@school.om'),
    ('noura.shehhi@school.om'),
    ('saeed.maamari@school.om'),
    ('abdullah.hinai@school.om')
) AS required(email)
ORDER BY email;

-- ============================================================================
-- Get the correct UUIDs for copy-paste
-- ============================================================================

SELECT 
  'v_teacher1_uuid UUID := ''' || id || '''; -- ahmed.harthi' as declaration
FROM auth.users WHERE email = 'ahmed.harthi@school.om'
UNION ALL
SELECT 
  'v_teacher2_uuid UUID := ''' || id || '''; -- fatima.saeedi'
FROM auth.users WHERE email = 'fatima.saeedi@school.om'
UNION ALL
SELECT 
  'v_teacher3_uuid UUID := ''' || id || '''; -- mohammed.balushi'
FROM auth.users WHERE email = 'mohammed.balushi@school.om'
UNION ALL
SELECT 
  'v_teacher4_uuid UUID := ''' || id || '''; -- noura.shehhi'
FROM auth.users WHERE email = 'noura.shehhi@school.om'
UNION ALL
SELECT 
  'v_teacher5_uuid UUID := ''' || id || '''; -- saeed.maamari'
FROM auth.users WHERE email = 'saeed.maamari@school.om'
UNION ALL
SELECT 
  'v_principal_uuid UUID := ''' || id || '''; -- abdullah.hinai'
FROM auth.users WHERE email = 'abdullah.hinai@school.om';
