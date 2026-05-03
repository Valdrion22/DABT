-- ============================================
-- DIAGNOSTIC: Teacher Compatibility View Mismatch
-- ============================================
-- Investigate why teachers view doesn't match users
-- ============================================

-- Check 1: Total count in compatibility view vs users filtered by teacher role
SELECT
  'Teachers view count' as metric,
  COUNT(*) as count
FROM teachers
UNION ALL
SELECT
  'Users with role=teacher' as metric,
  COUNT(*)
FROM users
WHERE role = 'teacher'
UNION ALL
SELECT
  'Users with teacher in roles array' as metric,
  COUNT(*)
FROM users
WHERE 'teacher' = ANY(roles)
UNION ALL
SELECT
  'Users with role=teacher OR teacher in roles array' as metric,
  COUNT(*)
FROM users
WHERE role = 'teacher' OR 'teacher' = ANY(roles);

-- Check 2: What does the teachers view definition look like?
SELECT 
  'Teachers view definition' as info,
  view_definition
FROM information_schema.views
WHERE table_schema = 'public'
  AND table_name = 'teachers';

-- Check 3: Find users who ARE in teachers view but might not have 'teacher' role
SELECT
  'Users in teachers view' as metric,
  COUNT(*) as count
FROM (
  SELECT u.id
  FROM public.users u
  WHERE u.role = 'teacher' OR 'teacher' = ANY(u.roles)
) AS teacher_users
UNION ALL
SELECT
  'Actual teachers view count' as metric,
  COUNT(*)
FROM teachers;

-- Check 4: Get sample of users with teacher role
SELECT
  id,
  role,
  roles,
  full_name_en,
  is_active
FROM users
WHERE role = 'teacher' OR 'teacher' = ANY(roles)
LIMIT 10;

-- Check 5: Get sample of teachers view
SELECT
  id,
  user_id,
  role,
  active,
  full_name_en
FROM teachers
LIMIT 10;
