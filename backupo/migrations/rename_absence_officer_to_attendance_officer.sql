-- Rename absence_officer role to attendance_officer
-- This migration:
-- 1. Updates all users with absence_officer role to attendance_officer
-- 2. Removes absence_officer from user_role enum
-- 3. Drops old RLS policies referencing absence_officer
-- 4. Updates policy names to use attendance_officer

BEGIN;

-- Step 1: Update all users with absence_officer role to attendance_officer
UPDATE users
SET role = 'attendance_officer'
WHERE role = 'absence_officer';

-- Verify the update
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM users
  WHERE role = 'absence_officer';
  
  IF v_count > 0 THEN
    RAISE EXCEPTION 'Failed to update all absence_officer users. Found % remaining.', v_count;
  END IF;
  
  RAISE NOTICE 'Successfully updated all absence_officer users to attendance_officer';
END $$;

-- Step 2: Drop old RLS policies that reference absence_officer
DROP POLICY IF EXISTS "absence_officer_select_attendance_logs" ON attendance_logs;
DROP POLICY IF EXISTS "absence_officer_update_attendance_logs" ON attendance_logs;
DROP POLICY IF EXISTS "absence_officer_select_audit_log" ON attendance_audit_log;
DROP POLICY IF EXISTS "absence_officer_insert_audit_log" ON attendance_audit_log;
DROP POLICY IF EXISTS "absence_officer_select_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "absence_officer_update_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "absence_officer_insert_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "absence_officer_select_late_policy" ON late_policy;
DROP POLICY IF EXISTS "absence_officer_select_students" ON students;

RAISE NOTICE 'Dropped old absence_officer RLS policies';

-- Step 3: Create new RLS policies with attendance_officer
-- attendance_logs: attendance_officer can SELECT and UPDATE within their school
CREATE POLICY "attendance_officer_select_attendance_logs"
ON attendance_logs
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

CREATE POLICY "attendance_officer_update_attendance_logs"
ON attendance_logs
FOR UPDATE
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
)
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

-- attendance_audit_log: attendance_officer can SELECT and INSERT within their school
CREATE POLICY "attendance_officer_select_audit_log"
ON attendance_audit_log
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

CREATE POLICY "attendance_officer_insert_audit_log"
ON attendance_audit_log
FOR INSERT
TO authenticated
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

-- daily_attendance_summary: attendance_officer can SELECT and UPDATE within their school
CREATE POLICY "attendance_officer_select_daily_summary"
ON daily_attendance_summary
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

CREATE POLICY "attendance_officer_update_daily_summary"
ON daily_attendance_summary
FOR UPDATE
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
)
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

CREATE POLICY "attendance_officer_insert_daily_summary"
ON daily_attendance_summary
FOR INSERT
TO authenticated
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

-- late_policy: attendance_officer can SELECT within their school
CREATE POLICY "attendance_officer_select_late_policy"
ON late_policy
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

-- students: attendance_officer can SELECT within their school
CREATE POLICY "attendance_officer_select_students"
ON students
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'
  )
);

RAISE NOTICE 'Created new attendance_officer RLS policies';

-- Step 4: Remove absence_officer from user_role enum
-- NOTE: PostgreSQL does not support removing enum values directly
-- We need to create a new enum and migrate
DO $$
BEGIN
  -- Check if absence_officer exists in enum
  IF EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'absence_officer' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    -- Create new enum without absence_officer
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
      'staff',
      'admin'
    );
    
    -- Update users table to use new enum
    ALTER TABLE users 
      ALTER COLUMN role TYPE user_role_new 
      USING role::text::user_role_new;
    
    -- Drop old enum and rename new one
    DROP TYPE user_role;
    ALTER TYPE user_role_new RENAME TO user_role;
    
    RAISE NOTICE 'Removed absence_officer from user_role enum';
  ELSE
    RAISE NOTICE 'absence_officer not found in user_role enum, skipping removal';
  END IF;
END $$;

-- Step 5: Update comments
COMMENT ON TYPE user_role IS 'User roles - absence_officer renamed to attendance_officer';

COMMIT;

-- Verification queries (run these after migration)
-- SELECT role, COUNT(*) FROM users GROUP BY role ORDER BY role;
-- SELECT policyname FROM pg_policies WHERE tablename IN ('attendance_logs', 'daily_attendance_summary', 'students') ORDER BY policyname;
