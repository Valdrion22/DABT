-- ============================================================================
-- CHECK RLS POLICIES FOR CLASS_SESSIONS
-- ============================================================================

-- Step 1: Check if RLS is enabled on class_sessions
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'class_sessions';

-- Step 2: Show all policies on class_sessions
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'class_sessions';

-- Step 3: Test if Mohammed can see his classes (run as Mohammed's user)
-- This simulates what the API query does
SELECT 
  id,
  teacher_id,
  subject,
  grade,
  section,
  day_of_week
FROM class_sessions
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND day_of_week = 5
  AND is_active = true
LIMIT 5;

-- Step 4: Check if there's a users record for Mohammed
SELECT 
  id,
  email,
  role,
  school_id
FROM users
WHERE id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;
