-- ============================================
-- OPTIONAL: HARD DROP DEPRECATED TABLES
-- ============================================
-- WARNING: ONLY RUN THIS AFTER FULL VALIDATION HAS PASSED
-- AND AFTER 2-4 WEEKS OF SUCCESSFUL PRODUCTION USE
-- ============================================
-- DO NOT RUN THIS WITHOUT EXPLICIT APPROVAL!
-- ============================================

-- ============================================
-- STEP 1: Verify backups exist first
-- ============================================
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'backup'
  AND table_name LIKE '%backup_20260503'
ORDER BY table_name;

-- ============================================
-- STEP 2: Drop deprecated backup tables from public schema
-- ============================================

-- Drop teachers deprecated backup
DROP TABLE IF EXISTS public.teachers_deprecated_backup_20260503 CASCADE;

-- Drop mapping tables deprecated backups
DROP TABLE IF EXISTS public.teacher_id_mapping_deprecated_backup_20260503 CASCADE;
DROP TABLE IF EXISTS public.student_id_mapping_deprecated_backup_20260503 CASCADE;

-- ============================================
-- STEP 3: Drop compatibility view (if app no longer needs it)
-- ============================================
-- Only uncomment this if you've verified the app doesn't use the teachers view anymore
-- DROP VIEW IF EXISTS public.teachers;

-- ============================================
-- STEP 4: Drop backup schema tables (optional, keep for archive)
-- ============================================
-- Uncomment if you want to remove the backup tables from the backup schema
-- DROP TABLE IF EXISTS backup.teachers_deprecated_backup_20260503;
-- DROP TABLE IF EXISTS backup.teacher_id_mapping_backup_20260503;
-- DROP TABLE IF EXISTS backup.student_id_mapping_backup_20260503;
-- DROP TABLE IF EXISTS backup.migration_log;

-- ============================================
-- SUMMARY
-- ============================================
SELECT '✅ Hard drop completed successfully!' as message;
