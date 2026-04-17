-- ============================================================================
-- TEMPORARY FIX: Disable RLS on class_sessions
-- This allows the query to work while we debug the auth context issue
-- ============================================================================

-- Disable RLS on class_sessions table
ALTER TABLE class_sessions DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'class_sessions';

-- Test query - should now return results
SELECT 
  'Test Query' as info,
  COUNT(*) as friday_classes
FROM class_sessions
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND day_of_week = 5
  AND is_active = true;
