# Manual: Remove absence_officer and staff from enum

PostgreSQL doesn't allow removing enum values that have dependencies (policies, triggers, views).

## Option 1: Leave them (RECOMMENDED)
Unused enum values don't hurt anything. System works fine with them there.

## Option 2: Manual removal via Supabase Dashboard

⚠️ **WARNING: This will temporarily break your app until you restore policies/triggers**

### Steps:

1. **Backup your database first!**

2. Go to Supabase SQL Editor and run:

```sql
-- Check what depends on users.role
SELECT 
  n.nspname as schema,
  c.relname as table_name,
  t.tgname as trigger_name
FROM pg_trigger t
JOIN pg_class c ON t.tgrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE t.tgname LIKE '%user%'
  AND n.nspname = 'public';

-- Check policies
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';
```

3. **Drop ALL triggers on users table:**

```sql
DROP TRIGGER IF EXISTS sync_user_metadata_trigger ON users;
-- Add any other triggers shown in step 2
```

4. **Drop ALL policies (you noted them in step 2):**

```sql
-- Example - adjust based on your actual policies
DROP POLICY IF EXISTS "policy_name" ON table_name;
-- Repeat for ALL policies
```

5. **Now recreate enum:**

```sql
BEGIN;

ALTER TABLE users ALTER COLUMN role DROP DEFAULT;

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

ALTER TABLE users ALTER COLUMN role SET DEFAULT 'teacher'::user_role;

COMMIT;
```

6. **Restore triggers** (check Supabase Auth triggers documentation)

7. **Restore ALL policies** (run your RLS migration files)

## Option 3: Fresh migration (NUCLEAR)

If you have a dev/staging environment, easier to:
1. Export data
2. Drop and recreate tables with correct enum
3. Import data

---

**Recommendation:** Just leave `absence_officer` and `staff` in the enum. They're harmless.
