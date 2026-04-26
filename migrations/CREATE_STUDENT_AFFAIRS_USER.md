# Create Student Affairs Test User

Follow these steps **in order** to create a test student affairs user.

## Prerequisites

- Access to Supabase Dashboard
- `student_affairs` role exists in `user_role` enum (already in types.ts)

## Steps

### Step 1: Create Auth User in Supabase Dashboard

**⚠️ MUST DO THIS FIRST - Migration will fail without it**

1. Go to **Authentication > Users** in Supabase Dashboard
2. Click **Add user** > **Create new user**
3. Fill in:
   - **Email**: `maryam.balushi@school.om`
   - **Password**: `teacher123` (or your TEST_TEACHER_PASSWORD)
   - **Auto Confirm User**: ✅ **YES** (important!)
4. Click **Create user**
5. **Copy the generated UUID** - you'll need it in Step 4

### Step 2: Get Your School ID

You need your school's UUID. Run this query in Supabase SQL Editor:

```sql
-- Find your school ID
SELECT id, name_ar, name_en FROM schools LIMIT 5;
```

Copy the `id` (UUID format like `550e8400-e29b-41d4-a716-446655440000`)

### Step 3: Run RLS Migration

Run the RLS policy migration:

```bash
# In Supabase SQL Editor, paste and run:
```

Contents of `migrations/add_student_affairs_rls.sql`

### Step 4: Update and Run User Creation Migration

1. Open `migrations/create_student_affairs_test_user.sql`
2. Find line 38: `v_school_id := '550e8400-e29b-41d4-a716-446655440000';`
3. **Replace** with your actual school UUID from Step 2
4. Run the migration in Supabase SQL Editor

### Step 5: Verify

The migration will output:
```
NOTICE:  Student affairs user created/updated successfully
NOTICE:  Auth User ID: <uuid>
NOTICE:  School ID: <uuid>
```

Then shows user details.

### Step 6: Test Login

1. Go to login page
2. Use credentials:
   - **Username**: `maryam.balushi@school.om`
   - **Password**: `teacher123`
3. Should redirect to `/dashboard/student-affairs`

## What Student Affairs Can Do

Currently:
- View premium student affairs dashboard
- See real-time student statistics
- View grade distribution
- See "under development" notice for QR printing features

Coming soon:
- Print QR codes for all students
- Print QR code for specific student
- Print QR codes for specific class/grade
- Customize card design
- Export PDF for printing

## Troubleshooting

### "Auth user not found"
✅ **This is expected!** You must create the auth user in Supabase Dashboard first (Step 1)

### "No school found"
- Make sure you updated line 38 with your actual school UUID
- Or run the query in Step 2 to find your school ID

### "Permission denied" when logging in
- Run the RLS migration first (Step 3)
- Check that policies were created:
  ```sql
  SELECT * FROM pg_policies 
  WHERE tablename IN ('students', 'classes')
  AND policyname LIKE '%student_affairs%';
  ```

### Can't see student data
- Verify RLS policies exist (query above)
- Check user's school_id matches students' school_id:
  ```sql
  SELECT u.school_id as user_school, 
         COUNT(s.id) as student_count
  FROM users u
  LEFT JOIN students s ON s.school_id = u.school_id
  WHERE u.email = 'maryam.balushi@school.om'
  GROUP BY u.school_id;
  ```

## Quick Setup (All Steps)

```sql
-- 1. First, create auth user in Dashboard (see Step 1)

-- 2. Run RLS policies
-- (paste contents of add_student_affairs_rls.sql)

-- 3. Get your school ID
SELECT id FROM schools LIMIT 1;

-- 4. Update and run user creation
-- (edit line 38 in create_student_affairs_test_user.sql with your school UUID)
-- (then paste and run the entire file)

-- 5. Verify
SELECT * FROM users WHERE email = 'maryam.balushi@school.om';
```
