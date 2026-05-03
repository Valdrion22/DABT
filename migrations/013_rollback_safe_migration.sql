-- ============================================
-- ROLLBACK: PRODUCTION SAFE MIGRATION
-- ============================================
-- Use this if you need to undo the 012_safe_production_migration
-- ============================================

-- Drop compatibility view first
DROP VIEW IF EXISTS public.teachers;

-- Restore original teachers table from backup
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'teachers_deprecated_backup_20260503') THEN
    ALTER TABLE public.teachers_deprecated_backup_20260503 RENAME TO teachers;
    RAISE NOTICE 'Restored teachers table from backup';
  ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'backup' AND table_name = 'teachers_deprecated_backup_20260503') THEN
    CREATE TABLE public.teachers AS
    SELECT * FROM backup.teachers_deprecated_backup_20260503;
    RAISE NOTICE 'Restored teachers table from backup schema';
  END IF;
END $$;

-- Restore mapping tables from backup if they exist
DO $$
BEGIN
  -- Restore teacher_id_mapping
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'teacher_id_mapping_deprecated_backup_20260503') THEN
    ALTER TABLE public.teacher_id_mapping_deprecated_backup_20260503 RENAME TO teacher_id_mapping;
    RAISE NOTICE 'Restored teacher_id_mapping table from backup';
  ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'backup' AND table_name = 'teacher_id_mapping_backup_20260503') THEN
    CREATE TABLE public.teacher_id_mapping AS
    SELECT * FROM backup.teacher_id_mapping_backup_20260503;
    RAISE NOTICE 'Restored teacher_id_mapping table from backup schema';
  END IF;
  
  -- Restore student_id_mapping
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'student_id_mapping_deprecated_backup_20260503') THEN
    ALTER TABLE public.student_id_mapping_deprecated_backup_20260503 RENAME TO student_id_mapping;
    RAISE NOTICE 'Restored student_id_mapping table from backup';
  ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'backup' AND table_name = 'student_id_mapping_backup_20260503') THEN
    CREATE TABLE public.student_id_mapping AS
    SELECT * FROM backup.student_id_mapping_backup_20260503;
    RAISE NOTICE 'Restored student_id_mapping table from backup schema';
  END IF;
END $$;

-- Log rollback
INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('013_rollback_safe_migration', 'ROLLBACK COMPLETE', 'completed');

SELECT '✅ Rollback completed successfully!' as message;
