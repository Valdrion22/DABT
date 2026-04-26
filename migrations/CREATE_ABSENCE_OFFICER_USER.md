# Create Absence Officer Test User

Follow these steps to create the absence officer test account.

## Step 1: Create Auth User in Supabase Dashboard

1. Open Supabase Dashboard: https://app.supabase.com
2. Select your project
3. Go to **Authentication** > **Users**
4. Click **"Add user"** button
5. Select **"Create new user"**
6. Fill in:
   - **Email**: `salim.rashidi@school.om`
   - **Password**: `teacher123` (or your TEST_TEACHER_PASSWORD from .env)
   - **Auto Confirm User**: ✅ **YES** (important!)
7. Click **"Create user"**
8. **Copy the generated UUID** (you'll need it for Step 2)

## Step 2: Run SQL Migration

### Option A: Automatic (Recommended)

If the auth user was created in Step 1, the migration will find it automatically:

```bash
# In Supabase SQL Editor, run:
migrations/create_absence_officer_test_user.sql
```

The script will:
- Find the auth user by email
- Get your school ID
- Create the user record in `users` table
- Link to your school

### Option B: Manual (If automatic fails)

If you need to specify IDs manually:

```sql
-- Replace these values:
-- YOUR_AUTH_UUID: The UUID from Step 1
-- YOUR_SCHOOL_ID: Your school's ID (check schools table)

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
  'YOUR_AUTH_UUID'::uuid,
  'salim.rashidi@school.om',
  'absence_officer',
  YOUR_SCHOOL_ID,
  'سالم الراشدي',
  'Salim Al-Rashidi',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'absence_officer',
  full_name_ar = 'سالم الراشدي',
  full_name_en = 'Salim Al-Rashidi',
  updated_at = NOW();
```

## Step 3: Verify User Creation

Run this query to verify:

```sql
SELECT 
  u.id,
  u.email,
  u.role,
  u.school_id,
  u.full_name_ar,
  u.full_name_en,
  s.name_ar as school_name_ar,
  s.name_en as school_name_en
FROM users u
LEFT JOIN schools s ON u.school_id = s.id
WHERE u.email = 'salim.rashidi@school.om';
```

Expected output:
```
id                  | <UUID>
email               | salim.rashidi@school.om
role                | absence_officer
school_id           | <your school ID>
full_name_ar        | سالم الراشدي
full_name_en        | Salim Al-Rashidi
school_name_ar      | <your school name>
school_name_en      | <your school name>
```

## Step 4: Test Login

1. Go to login page: http://localhost:3000/login
2. Click "حسابات تجريبية" (Test Accounts)
3. Click "سالم الراشدي" pill
4. Enter password: `teacher123`
5. Click login

Should redirect to `/dashboard` with Absence Officer Dashboard.

## Troubleshooting

### "Auth user not found" error
- Make sure you created the auth user in Step 1
- Check email is exactly: `salim.rashidi@school.om`
- Verify user exists in Authentication > Users

### "No school found" error
- Create a school first in `schools` table
- Or manually specify school_id in Option B

### "Invalid username or password" error
- Verify password matches TEST_TEACHER_PASSWORD in .env
- Check "Auto Confirm User" was enabled
- Try resetting password in Supabase Dashboard

### User exists but wrong role
- Run the migration again (it will update the role)
- Or manually update: `UPDATE users SET role = 'absence_officer' WHERE email = 'salim.rashidi@school.om';`

## Quick Reference

**Email**: `salim.rashidi@school.om`  
**Password**: `teacher123` (default)  
**Role**: `absence_officer`  
**Name (AR)**: سالم الراشدي  
**Name (EN)**: Salim Al-Rashidi
