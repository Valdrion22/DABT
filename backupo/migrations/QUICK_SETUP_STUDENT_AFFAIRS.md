# Quick Setup - Student Affairs User

## Step 1: Create Auth User

1. Open Supabase Dashboard
2. Go to **Authentication** > **Users**
3. Click **"Add user"** button
4. Select **"Create new user"**
5. Fill in:
   ```
   Email: maryam.balushi@school.om
   Password: teacher123
   ```
6. ✅ Check **"Auto Confirm User"**
7. Click **"Create user"**
8. **COPY THE UUID** shown in the users list (looks like: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

## Step 2: Get School UUID

In Supabase SQL Editor, run:

```sql
SELECT id, name_ar, name_en FROM schools LIMIT 5;
```

Copy the `id` column value (UUID format)

## Step 3: Run RLS Policies

In Supabase SQL Editor, paste and run:

```sql
-- Student affairs RLS policies
CREATE POLICY IF NOT EXISTS "student_affairs_select_students"
ON students
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND students.school_id = users.school_id
  )
);

CREATE POLICY IF NOT EXISTS "student_affairs_select_classes"
ON classes
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'student_affairs'
    AND classes.school_id = users.school_id
  )
);
```

## Step 4: Create User Record

In Supabase SQL Editor, paste this and **REPLACE THE TWO VALUES**:

```sql
INSERT INTO users (
  id,
  email,
  role,
  school_id,
  full_name_ar,
  full_name_en,
  created_at,
  updated_at
)
VALUES (
  'PASTE_AUTH_UUID_HERE'::UUID,  -- From Step 1
  'maryam.balushi@school.om',
  'student_affairs',
  'PASTE_SCHOOL_UUID_HERE',  -- From Step 2
  'مريم البلوشي',
  'Maryam Al-Balushi',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'student_affairs',
  school_id = EXCLUDED.school_id,
  full_name_ar = 'مريم البلوشي',
  full_name_en = 'Maryam Al-Balushi',
  updated_at = NOW();
```

## Step 5: Verify

Run:

```sql
SELECT 
  u.id,
  u.email,
  u.role,
  u.school_id,
  u.full_name_ar,
  COUNT(s.id) as accessible_students
FROM users u
LEFT JOIN students s ON s.school_id = u.school_id
WHERE u.email = 'maryam.balushi@school.om'
GROUP BY u.id, u.email, u.role, u.school_id, u.full_name_ar;
```

Should show:
- User details
- Number of accessible students

## Step 6: Test Login

1. Go to your app's login page
2. Login with:
   - Email: `maryam.balushi@school.om`
   - Password: `teacher123`
3. Should redirect to `/dashboard/student-affairs`
4. Should see student statistics and grade distribution

## Done! 🎉

Student Affairs user is ready. Dashboard shows:
- Total students count
- Grade distribution
- Premium UI with animations
- "Under development" notice for QR printing

---

## Troubleshooting

**Can't login?**
- Check auth user was created in Dashboard
- Verify email is exactly: `maryam.balushi@school.om`
- Check "Auto Confirm User" was enabled

**No students showing?**
- Verify school_id matches between users and students tables
- Check RLS policies were created (Step 3)
- Run verification query from Step 5

**Permission denied?**
- Re-run RLS policies from Step 3
- Check user role is exactly `student_affairs`
