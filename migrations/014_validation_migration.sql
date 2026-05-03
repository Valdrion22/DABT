-- ============================================
-- VALIDATION: PRODUCTION SAFE MIGRATION
-- ============================================
-- Run these queries after migration to verify everything is working
-- ============================================

-- ============================================
-- 1. Verify teacher data integrity
-- ============================================
SELECT
  'Active teachers in users' as metric,
  COUNT(*) as count
FROM users
WHERE (role = 'teacher' OR 'teacher' = ANY(roles))
  AND is_active = true
UNION ALL
SELECT
  'Total users' as metric,
  COUNT(*) as count
FROM users;

-- Check that the compatibility view works (should now match)
SELECT
  'Teachers compatibility view row count' as metric,
  COUNT(*) as count
FROM teachers;

-- Verify view matches users
SELECT
  CASE
    WHEN (SELECT COUNT(*) FROM teachers) = (SELECT COUNT(*) FROM users WHERE (role = 'teacher' OR 'teacher' = ANY(roles)))
    THEN '✅ Compatibility view matches users'
    ELSE '❌ Compatibility view does NOT match users'
  END as status;

-- ============================================
-- 2. Verify no broken foreign keys
-- ============================================
SELECT
  'Class sessions valid teacher references' as metric,
  COUNT(*) as valid
FROM class_sessions
WHERE teacher_id IS NOT NULL
  AND EXISTS (SELECT 1 FROM users WHERE id = class_sessions.teacher_id);

-- ============================================
-- 3. Verify student data is untouched
-- ============================================
SELECT
  'Total students' as metric,
  COUNT(*) as count
FROM students
UNION ALL
SELECT
  'Total active students',
  COUNT(*)
FROM students
WHERE is_active = true;

-- ============================================
-- 4. Verify attendance and scan data is untouched
-- ============================================
SELECT
  'Total attendance logs' as metric,
  COUNT(*) as count
FROM attendance_logs
UNION ALL
SELECT
  'Total scan events',
  COUNT(*)
FROM scan_events;

-- ============================================
-- 5. Verify RLS policies are still in place
-- ============================================
SELECT
  tablename,
  COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('users', 'students', 'behavior_incidents', 'exit_requests')
GROUP BY tablename
ORDER BY tablename;

-- ============================================
-- 6. Verify backup tables exist
-- ============================================
SELECT
  table_schema,
  table_name
FROM information_schema.tables
WHERE (table_schema = 'public' OR table_schema = 'backup')
  AND table_name LIKE '%backup%'
ORDER BY table_schema, table_name;

-- ============================================
-- 7. Check what teachers object actually is now
-- ============================================
SELECT
  CASE
    WHEN (SELECT table_type FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'teachers') = 'VIEW'
    THEN '✅ teachers is now a VIEW (correct!)'
    ELSE '❌ teachers is still a TABLE (needs fixing)'
  END as status;

-- ============================================
-- END OF VALIDATION
-- ============================================
