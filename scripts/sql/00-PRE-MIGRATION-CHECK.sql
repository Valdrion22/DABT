-- ============================================================================
-- PRE-MIGRATION CHECK - Verify Database State Before Applying RLS Fixes
-- ============================================================================
-- Run this BEFORE applying 07-rls-policies-FIXED-V2.sql
-- This will tell you if your database needs schema migration
-- ============================================================================

DO $$
DECLARE
  schools_id_type TEXT;
  users_school_id_type TEXT;
  students_school_id_type TEXT;
  needs_migration BOOLEAN := false;
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'DATABASE SCHEMA CHECK';
  RAISE NOTICE '========================================';
  
  -- Check schools.id type
  SELECT data_type INTO schools_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'schools'
    AND column_name = 'id';
    
  RAISE NOTICE 'schools.id type: %', COALESCE(schools_id_type, 'TABLE NOT FOUND');
  
  IF schools_id_type != 'uuid' THEN
    RAISE WARNING 'schools.id is %, should be uuid', schools_id_type;
    needs_migration := true;
  END IF;
  
  -- Check users.school_id type
  SELECT data_type INTO users_school_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'users'
    AND column_name = 'school_id';
    
  RAISE NOTICE 'users.school_id type: %', COALESCE(users_school_id_type, 'COLUMN NOT FOUND');
  
  IF users_school_id_type != 'uuid' THEN
    RAISE WARNING 'users.school_id is %, should be uuid', users_school_id_type;
    needs_migration := true;
  END IF;
  
  -- Check students.school_id type
  SELECT data_type INTO students_school_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'students'
    AND column_name = 'school_id';
    
  RAISE NOTICE 'students.school_id type: %', COALESCE(students_school_id_type, 'COLUMN NOT FOUND');
  
  IF students_school_id_type != 'uuid' THEN
    RAISE WARNING 'students.school_id is %, should be uuid', students_school_id_type;
    needs_migration := true;
  END IF;
  
  RAISE NOTICE '========================================';
  
  IF needs_migration THEN
    RAISE NOTICE 'STATUS: MIGRATION NEEDED';
    RAISE NOTICE 'Your database has INTEGER school_id columns';
    RAISE NOTICE 'You need to run a migration to convert to UUID';
    RAISE NOTICE 'This is a BREAKING CHANGE and requires data migration';
    RAISE NOTICE '';
    RAISE NOTICE 'OPTIONS:';
    RAISE NOTICE '1. If this is a NEW database with NO data:';
    RAISE NOTICE '   - Drop and recreate tables with UUID';
    RAISE NOTICE '   - Run scripts/sql/02-core-tables.sql';
    RAISE NOTICE '';
    RAISE NOTICE '2. If you have EXISTING data:';
    RAISE NOTICE '   - You need a complex migration script';
    RAISE NOTICE '   - Contact support or see migration guide';
    RAISE NOTICE '';
    RAISE NOTICE '3. ALTERNATIVE: Keep INTEGER school_id';
    RAISE NOTICE '   - Modify RLS functions to return INTEGER';
    RAISE NOTICE '   - Update TypeScript to use number instead of string';
  ELSE
    RAISE NOTICE 'STATUS: READY FOR RLS FIX';
    RAISE NOTICE 'Your database schema is correct (UUID)';
    RAISE NOTICE 'You can safely run 07-rls-policies-FIXED-V2.sql';
  END IF;
  
  RAISE NOTICE '========================================';
END $$;
