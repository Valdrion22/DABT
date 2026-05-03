-- ============================================
-- FIX: Teachers table still exists instead of view
-- ============================================
-- The migration renamed teachers to backup, but view creation may have failed
-- Let's check and fix this
-- ============================================

-- Step 1: Check what teachers actually is
SELECT 
  'teachers table_type' as info,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public' 
  AND table_name = 'teachers';

-- Step 2: Check if the backup table exists
SELECT 
  'teachers_deprecated_backup_20260503 exists' as info,
  COUNT(*) as count
FROM information_schema.tables
WHERE table_schema = 'public' 
  AND table_name = 'teachers_deprecated_backup_20260503';

-- Step 3: Get teachers data before we convert to backup
SELECT 
  COUNT(*) as current_teachers_table_count
FROM teachers
WHERE active = true;

-- Step 4: Backup current teachers table to backup schema
CREATE TABLE IF NOT EXISTS backup.teachers_backup_final AS
SELECT * FROM public.teachers;

-- Step 5: Rename public teachers table to deprecated backup
ALTER TABLE public.teachers RENAME TO teachers_deprecated_backup_20260503_final;

-- Step 6: Now create the compatibility view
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

-- Step 7: Verify the fix
SELECT
  'Teachers view count' as metric,
  COUNT(*) as count
FROM teachers
UNION ALL
SELECT
  'Users teacher count' as metric,
  COUNT(*)
FROM users
WHERE role = 'teacher' OR 'teacher' = ANY(roles);
