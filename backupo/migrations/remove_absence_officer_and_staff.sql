-- Remove absence_officer and staff roles from user_role enum
-- Migrate any absence_officer users to attendance_officer
-- This assumes attendance_officer already exists in the enum

BEGIN;

-- Step 1: Migrate users from absence_officer to attendance_officer
UPDATE users
SET role = 'attendance_officer'
WHERE role = 'absence_officer';

-- Verify no absence_officer users remain
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM users
  WHERE role = 'absence_officer';
  
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Failed to migrate all absence_officer users. Found % remaining.', v_count;
  END IF;
  
  RAISE NOTICE '✅ Migrated all absence_officer users to attendance_officer';
END $$;

-- Step 2: Check for staff users (should be none, but verify)
DO $$
DECLARE
  v_staff_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_staff_count
  FROM users
  WHERE role = 'staff';
  
  IF v_staff_count > 0 THEN
    RAISE EXCEPTION 'Found % users with staff role. Please reassign them before running this migration.', v_staff_count;
  END IF;
  
  RAISE NOTICE '✅ No staff users found';
END $$;

-- Step 3: Drop old RLS policies that reference absence_officer
DO $$
BEGIN
  DROP POLICY IF EXISTS "absence_officer_select_attendance_logs" ON attendance_logs;
  DROP POLICY IF EXISTS "absence_officer_update_attendance_logs" ON attendance_logs;
  DROP POLICY IF EXISTS "absence_officer_select_audit_log" ON attendance_audit_log;
  DROP POLICY IF EXISTS "absence_officer_insert_audit_log" ON attendance_audit_log;
  DROP POLICY IF EXISTS "absence_officer_select_daily_summary" ON daily_attendance_summary;
  DROP POLICY IF EXISTS "absence_officer_update_daily_summary" ON daily_attendance_summary;
  DROP POLICY IF EXISTS "absence_officer_insert_daily_summary" ON daily_attendance_summary;
  DROP POLICY IF EXISTS "absence_officer_select_late_policy" ON late_policy;
  DROP POLICY IF EXISTS "absence_officer_select_students" ON students;
  
  RAISE NOTICE '✅ Dropped old absence_officer RLS policies';
END $$;

-- Step 4: Remove absence_officer and staff from user_role enum
-- PostgreSQL doesn't support removing enum values directly, so we recreate the enum
DO $$
DECLARE
  policy_record RECORD;
BEGIN
  -- Drop ALL RLS policies (required to change enum type)
  -- We'll need to recreate them after
  FOR policy_record IN 
    SELECT n.nspname as schemaname, 
           c.relname as tablename, 
           p.polname as policyname
    FROM pg_policy p
    JOIN pg_class c ON p.polrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE n.nspname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', 
      policy_record.policyname, 
      policy_record.schemaname, 
      policy_record.tablename
    );
    RAISE NOTICE 'Dropped policy: %.%', policy_record.tablename, policy_record.policyname;
  END LOOP;
  
  -- Drop default constraint
  ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
  
  -- Create new enum without absence_officer and staff
  CREATE TYPE user_role_new AS ENUM (
    'teacher',
    'principal',
    'vice_principal',
    'assistant_principal',
    'student_affairs',
    'attendance_officer',
    'activities_specialist',
    'yard_supervisor',
    'parent',
    'admin'
  );

  -- Update users table to use new enum
  ALTER TABLE users ALTER COLUMN role TYPE user_role_new USING role::text::user_role_new;

  -- Drop old enum and rename new one
  DROP TYPE user_role;
  ALTER TYPE user_role_new RENAME TO user_role;
  
  -- Restore default
  ALTER TABLE users ALTER COLUMN role SET DEFAULT 'teacher'::user_role;

  RAISE NOTICE '✅ Removed absence_officer and staff from user_role enum';
  RAISE NOTICE '⚠️  WARNING: ALL RLS policies were dropped to change enum';
  RAISE NOTICE '⚠️  Run RLS policy migrations to restore security';
END $$;

-- Step 6: Update comment
COMMENT ON TYPE user_role IS 'User roles - absence_officer removed (migrated to attendance_officer), staff removed';

COMMIT;

-- Verification queries
SELECT '=== VERIFICATION ===' as status;
SELECT 'User roles:' as info;
SELECT role, COUNT(*) as count FROM users GROUP BY role ORDER BY role;

SELECT 'Enum values:' as info;
SELECT enumlabel as role FROM pg_enum 
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
ORDER BY enumlabel;

-- IMPORTANT: Recreate RLS policies
-- All policies using users.role were dropped during enum migration
-- Run your RLS policy migration files to restore them
-- Example: migrations/fix_*_rls.sql files
