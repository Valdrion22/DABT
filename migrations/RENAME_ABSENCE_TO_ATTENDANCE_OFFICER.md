# Rename absence_officer to attendance_officer

Run SQL in Supabase SQL Editor:

```sql
-- Step 1: Update users table
UPDATE users
SET role = 'attendance_officer'
WHERE role = 'absence_officer';

-- Step 2: Drop old RLS policies
DROP POLICY IF EXISTS "absence_officer_select_attendance_logs" ON attendance_logs;
DROP POLICY IF EXISTS "absence_officer_update_attendance_logs" ON attendance_logs;
DROP POLICY IF EXISTS "absence_officer_select_audit_log" ON attendance_audit_log;
DROP POLICY IF EXISTS "absence_officer_insert_audit_log" ON attendance_audit_log;
DROP POLICY IF EXISTS "absence_officer_select_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "absence_officer_update_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "absence_officer_insert_daily_summary" ON daily_attendance_summary;
DROP POLICY IF EXISTS "absence_officer_select_late_policy" ON late_policy;
DROP POLICY IF EXISTS "absence_officer_select_students" ON students;

-- Step 3: Create new RLS policies with attendance_officer
CREATE POLICY "attendance_officer_select_attendance_logs"
ON attendance_logs FOR SELECT TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_update_attendance_logs"
ON attendance_logs FOR UPDATE TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'))
WITH CHECK (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_select_audit_log"
ON attendance_audit_log FOR SELECT TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_insert_audit_log"
ON attendance_audit_log FOR INSERT TO authenticated
WITH CHECK (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_select_daily_summary"
ON daily_attendance_summary FOR SELECT TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_update_daily_summary"
ON daily_attendance_summary FOR UPDATE TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'))
WITH CHECK (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_insert_daily_summary"
ON daily_attendance_summary FOR INSERT TO authenticated
WITH CHECK (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_select_late_policy"
ON late_policy FOR SELECT TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

CREATE POLICY "attendance_officer_select_students"
ON students FOR SELECT TO authenticated
USING (school_id IN (SELECT school_id FROM users WHERE id = auth.uid() AND role = 'attendance_officer'));

-- Step 4: Update enum (remove absence_officer + staff)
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

ALTER TABLE users ALTER COLUMN role TYPE user_role_new USING role::text::user_role_new;
DROP TYPE user_role;
ALTER TYPE user_role_new RENAME TO user_role;

-- Verify
SELECT role, COUNT(*) FROM users GROUP BY role ORDER BY role;
```

## After running SQL:

1. Verify enum updated:
```sql
SELECT enumlabel FROM pg_enum 
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
ORDER BY enumlabel;
```

Expected output (no `absence_officer` or `staff`):
- activities_specialist
- admin
- assistant_principal
- attendance_officer
- parent
- principal
- student_affairs
- teacher
- vice_principal
- yard_supervisor

2. Test login with attendance officer account
3. Verify dashboard loads at `/dashboard/attendance-officer`
4. Check all subpages work
