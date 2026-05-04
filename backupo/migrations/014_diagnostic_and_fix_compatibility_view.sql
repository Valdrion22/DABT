-- ============================================
-- DIAGNOSTIC & AUTO-FIX: Teacher Compatibility View
-- ============================================
-- This will identify and fix the mismatch
-- ============================================

-- Check the current view definition
SELECT 
  'Current view definition' as info,
  view_definition
FROM information_schema.views
WHERE table_schema = 'public'
  AND table_name = 'teachers';

-- Get exact counts
SELECT
  'Count in teachers view' as metric,
  (SELECT COUNT(*) FROM teachers) as count
UNION ALL
SELECT
  'Count in users (role=teacher)' as metric,
  (SELECT COUNT(*) FROM users WHERE role = 'teacher')
UNION ALL
SELECT
  'Count in users (teacher in roles)' as metric,
  (SELECT COUNT(*) FROM users WHERE 'teacher' = ANY(roles))
UNION ALL
SELECT
  'Count in users (combined)' as metric,
  (SELECT COUNT(*) FROM users WHERE role = 'teacher' OR 'teacher' = ANY(roles));

-- DROP and recreate the compatibility view to ensure it matches
DROP VIEW IF EXISTS public.teachers;

CREATE OR REPLACE VIEW public.teachers AS
SELECT 
  u.id,
  u.id as user_id,
  u.school_id,
  u.person_id,
  u.full_name_ar,
  u.full_name_en,
  u.email,
  u.phone,
  u.role,
  u.roles,
  u.is_active as active,
  u.created_at,
  u.updated_at
FROM public.users u
WHERE u.role = 'teacher' OR 'teacher' = ANY(u.roles);

COMMENT ON VIEW public.teachers IS 'Compatibility view - reads from users table. Deprecated: use users table directly.';

-- Verify the fix
SELECT
  CASE
    WHEN (SELECT COUNT(*) FROM teachers) = (SELECT COUNT(*) FROM users WHERE (role = 'teacher' OR 'teacher' = ANY(roles)))
    THEN '✅ FIXED: Compatibility view now matches users'
    ELSE '❌ STILL MISMATCH - needs manual investigation'
  END as status;
