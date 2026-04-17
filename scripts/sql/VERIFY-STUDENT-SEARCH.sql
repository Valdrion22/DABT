-- ============================================================================
-- VERIFY STUDENT SEARCH SETUP
-- Run this to check if student search will work
-- ============================================================================

-- 1. Check if students exist
SELECT 
  'Total Students' as check_name,
  COUNT(*) as count,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ PASS'
    ELSE '❌ FAIL - No students found'
  END as status
FROM students;

-- 2. Check active students
SELECT 
  'Active Students' as check_name,
  COUNT(*) as count,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ PASS'
    ELSE '❌ FAIL - No active students'
  END as status
FROM students
WHERE is_active = true;

-- 3. Check students by school
SELECT 
  s.name_ar as school_name,
  COUNT(st.id) as student_count,
  CASE 
    WHEN COUNT(st.id) > 0 THEN '✅ Has students'
    ELSE '⚠️ No students'
  END as status
FROM schools s
LEFT JOIN students st ON st.school_id = s.id AND st.is_active = true
GROUP BY s.id, s.name_ar
ORDER BY student_count DESC;

-- 4. Check if users have school_id
SELECT 
  'Users with school_id' as check_name,
  COUNT(*) as count,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ PASS'
    ELSE '❌ FAIL - No users have school_id'
  END as status
FROM users
WHERE school_id IS NOT NULL;

-- 5. Check users without school_id
SELECT 
  'Users WITHOUT school_id' as check_name,
  COUNT(*) as count,
  CASE 
    WHEN COUNT(*) = 0 THEN '✅ PASS'
    ELSE '⚠️ WARNING - Some users missing school_id'
  END as status
FROM users
WHERE school_id IS NULL;

-- 6. List users without school_id (if any)
SELECT 
  email,
  full_name_ar,
  role,
  '❌ Missing school_id' as issue
FROM users
WHERE school_id IS NULL
ORDER BY email;

-- 7. Check RLS policies on students table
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
WHERE tablename = 'students'
ORDER BY policyname;

-- 8. Check if RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  CASE 
    WHEN rowsecurity THEN '✅ RLS Enabled'
    ELSE '⚠️ RLS Disabled'
  END as status
FROM pg_tables
WHERE tablename = 'students';

-- 9. Sample students for testing search
SELECT 
  id,
  student_id_number,
  full_name_ar,
  full_name_en,
  grade,
  section,
  is_active,
  school_id
FROM students
WHERE is_active = true
ORDER BY full_name_ar
LIMIT 10;

-- 10. Check indexes for search performance
SELECT
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename = 'students'
  AND (
    indexname LIKE '%name%' OR
    indexname LIKE '%student_id%' OR
    indexname LIKE '%school%'
  )
ORDER BY indexname;

-- ============================================================================
-- SUMMARY
-- ============================================================================
SELECT 
  '=== SUMMARY ===' as section,
  '' as detail;

SELECT 
  'Students' as item,
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE is_active = true) as active,
  COUNT(DISTINCT school_id) as schools
FROM students;

SELECT 
  'Users' as item,
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE school_id IS NOT NULL) as with_school,
  COUNT(*) FILTER (WHERE school_id IS NULL) as without_school
FROM users;

-- ============================================================================
-- RECOMMENDATIONS
-- ============================================================================
DO $$
DECLARE
  student_count INTEGER;
  active_count INTEGER;
  user_school_count INTEGER;
  rls_enabled BOOLEAN;
BEGIN
  -- Check students
  SELECT COUNT(*) INTO student_count FROM students;
  SELECT COUNT(*) INTO active_count FROM students WHERE is_active = true;
  SELECT COUNT(*) INTO user_school_count FROM users WHERE school_id IS NOT NULL;
  SELECT rowsecurity INTO rls_enabled FROM pg_tables WHERE tablename = 'students';

  RAISE NOTICE '';
  RAISE NOTICE '=== RECOMMENDATIONS ===';
  RAISE NOTICE '';

  IF student_count = 0 THEN
    RAISE NOTICE '❌ NO STUDENTS FOUND';
    RAISE NOTICE '   → Run: scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql';
    RAISE NOTICE '';
  ELSIF active_count = 0 THEN
    RAISE NOTICE '⚠️  NO ACTIVE STUDENTS';
    RAISE NOTICE '   → Update students: UPDATE students SET is_active = true;';
    RAISE NOTICE '';
  ELSE
    RAISE NOTICE '✅ Students exist: % total, % active', student_count, active_count;
    RAISE NOTICE '';
  END IF;

  IF user_school_count = 0 THEN
    RAISE NOTICE '❌ NO USERS HAVE SCHOOL_ID';
    RAISE NOTICE '   → Update users with school_id';
    RAISE NOTICE '   → Run: scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql';
    RAISE NOTICE '';
  ELSE
    RAISE NOTICE '✅ Users have school_id: % users', user_school_count;
    RAISE NOTICE '';
  END IF;

  IF NOT rls_enabled THEN
    RAISE NOTICE '⚠️  RLS NOT ENABLED ON STUDENTS TABLE';
    RAISE NOTICE '   → Enable: ALTER TABLE students ENABLE ROW LEVEL SECURITY;';
    RAISE NOTICE '';
  ELSE
    RAISE NOTICE '✅ RLS is enabled on students table';
    RAISE NOTICE '';
  END IF;

  RAISE NOTICE '=== NEXT STEPS ===';
  RAISE NOTICE '';
  RAISE NOTICE '1. Ensure you have students in the database';
  RAISE NOTICE '2. Ensure all users have school_id set';
  RAISE NOTICE '3. Test search at: /dashboard/find-student';
  RAISE NOTICE '4. Search for a student name (Arabic or English)';
  RAISE NOTICE '';
END $$;
