-- ============================================
-- PRODUCTION SAFE MIGRATION
-- ============================================
-- Risk Level: MEDIUM (no destructive drops)
-- Downtime: None (app continues working)
-- Date: 2026-05-03
-- ============================================

-- ============================================
-- PHASE 0 — BACKUP (CRITICAL)
-- ============================================
-- Create backup schema if not exists
CREATE SCHEMA IF NOT EXISTS backup;

-- Create migration log table
CREATE TABLE IF NOT EXISTS backup.migration_log (
  id SERIAL PRIMARY KEY,
  migration_name VARCHAR(255) NOT NULL,
  phase VARCHAR(50) NOT NULL,
  executed_at TIMESTAMPTZ DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'started'
);

-- Log start
INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('012_safe_production_migration', 'PHASE 0 - BACKUP', 'started');

-- Backup teachers table
CREATE TABLE IF NOT EXISTS backup.teachers_deprecated_backup_20260503 AS
SELECT * FROM public.teachers;

-- Backup mapping tables if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'teacher_id_mapping') THEN
    CREATE TABLE IF NOT EXISTS backup.teacher_id_mapping_backup_20260503 AS
    SELECT * FROM public.teacher_id_mapping;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'student_id_mapping') THEN
    CREATE TABLE IF NOT EXISTS backup.student_id_mapping_backup_20260503 AS
    SELECT * FROM public.student_id_mapping;
  END IF;
END $$;

-- Log backup complete
UPDATE backup.migration_log
SET status = 'completed', executed_at = NOW()
WHERE migration_name = '012_safe_production_migration' AND phase = 'PHASE 0 - BACKUP';

INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('012_safe_production_migration', 'PHASE 1 - PREPARE', 'started');

-- ============================================
-- PHASE 1 — PREPARE CANONICAL STRUCTURE
-- ============================================
-- Ensure users table has all necessary indexes
CREATE INDEX IF NOT EXISTS idx_users_school_id ON users(school_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_roles ON users USING GIN(roles);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Log phase 1 complete
UPDATE backup.migration_log
SET status = 'completed', executed_at = NOW()
WHERE migration_name = '012_safe_production_migration' AND phase = 'PHASE 1 - PREPARE';

INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('012_safe_production_migration', 'PHASE 2 - MIGRATE DATA', 'started');

-- ============================================
-- PHASE 2 — MIGRATE ANY REMAINING TEACHER DATA TO USERS
-- ============================================
-- Sync any remaining active teachers from teachers to users
DO $$
DECLARE
  v_teacher_record RECORD;
  v_count INTEGER := 0;
BEGIN
  RAISE NOTICE 'Syncing remaining teachers to users table...';
  
  FOR v_teacher_record IN
    SELECT 
      t.id as teacher_id,
      t.user_id,
      t.school_id,
      t.full_name_ar,
      t.full_name_en,
      t.email,
      t.phone,
      t.active,
      t.role,
      t.subject_ar,
      t.subject_en,
      t.grade,
      t.section
    FROM public.teachers t
    WHERE t.active = true
      AND NOT EXISTS (
        SELECT 1 FROM public.users u
        WHERE u.id = t.user_id
      )
    ORDER BY t.school_id, t.full_name_ar
  LOOP
    -- Insert missing user
    INSERT INTO public.users (
      id,
      school_id,
      person_id,
      email,
      username,
      full_name_ar,
      full_name_en,
      phone,
      role,
      roles,
      person_type,
      is_active
    ) VALUES (
      v_teacher_record.user_id,
      v_teacher_record.school_id,
      v_teacher_record.teacher_id,
      v_teacher_record.email,
      COALESCE(SPLIT_PART(v_teacher_record.email, '@', 1), 'teacher_' || v_teacher_record.teacher_id),
      v_teacher_record.full_name_ar,
      v_teacher_record.full_name_en,
      v_teacher_record.phone,
      v_teacher_record.role,
      ARRAY[v_teacher_record.role],
      'teacher',
      v_teacher_record.active
    )
    ON CONFLICT (id) DO NOTHING;
    
    v_count := v_count + 1;
  END LOOP;
  
  RAISE NOTICE '✅ Synced % remaining teachers to users', v_count;
END $$;

-- Log phase 2 complete
UPDATE backup.migration_log
SET status = 'completed', executed_at = NOW()
WHERE migration_name = '012_safe_production_migration' AND phase = 'PHASE 2 - MIGRATE DATA';

INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('012_safe_production_migration', 'PHASE 3 - COMPATIBILITY', 'started');

-- ============================================
-- PHASE 3 — COMPATIBILITY LAYER
-- ============================================
-- Rename old teachers table to deprecated backup first
ALTER TABLE IF EXISTS public.teachers RENAME TO teachers_deprecated_backup_20260503;

-- Create compatibility view named public.teachers that reads from users
-- This ensures apps that still expect the teachers table continue working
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

-- Add comment to view
COMMENT ON VIEW public.teachers IS 'Compatibility view - reads from users table. Deprecated: use users table directly.';

-- Log phase 3 complete
UPDATE backup.migration_log
SET status = 'completed', executed_at = NOW()
WHERE migration_name = '012_safe_production_migration' AND phase = 'PHASE 3 - COMPATIBILITY';

INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('012_safe_production_migration', 'PHASE 4 - DEPRECATE MAPPING TABLES', 'started');

-- ============================================
-- PHASE 4 — DEPRECATE LEGACY MAPPING TABLES
-- ============================================
-- Rename mapping tables to deprecated backups if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'teacher_id_mapping') THEN
    ALTER TABLE public.teacher_id_mapping RENAME TO teacher_id_mapping_deprecated_backup_20260503;
    RAISE NOTICE 'Renamed teacher_id_mapping to deprecated backup';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'student_id_mapping') THEN
    ALTER TABLE public.student_id_mapping RENAME TO student_id_mapping_deprecated_backup_20260503;
    RAISE NOTICE 'Renamed student_id_mapping to deprecated backup';
  END IF;
END $$;

-- Log phase 4 complete
UPDATE backup.migration_log
SET status = 'completed', executed_at = NOW()
WHERE migration_name = '012_safe_production_migration' AND phase = 'PHASE 4 - DEPRECATE MAPPING TABLES';

INSERT INTO backup.migration_log (migration_name, phase, status)
VALUES ('012_safe_production_migration', 'COMPLETE', 'started');

-- ============================================
-- PHASE 5 — MIGRATION COMPLETE
-- ============================================
-- Log final status
UPDATE backup.migration_log
SET status = 'completed', executed_at = NOW()
WHERE migration_name = '012_safe_production_migration' AND phase = 'COMPLETE';

-- ============================================
-- SUMMARY
-- ============================================
SELECT '✅ Migration completed successfully!' as message;
SELECT * FROM backup.migration_log WHERE migration_name = '012_safe_production_migration' ORDER BY executed_at;
