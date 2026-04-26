# Create Attendance Officer Test User

Follow these steps to create a test attendance officer user.

## Prerequisites

- Access to Supabase Dashboard
- School record exists in database
- `attendance_officer` role exists in `user_role` enum (already in types.ts)

## Option A: Convert Existing Absence Officer

If you already have an absence_officer user (e.g., `maryam.balushi@school.om`):

1. Open `migrations/convert_absence_to_attendance_officer.sql`
2. Update the email if needed (line 10)
3. Run in Supabase SQL Editor
4. User will now see Attendance Officer dashboard on next login

```sql
-- Edit email in migration file, then run:
psql -f migrations/convert_absence_to_attendance_officer.sql
```

## Option B: Create New User

### 1. Create Auth User in Supabase Dashboard

1. Go to **Authentication > Users**
2. Click **Add user** > **Create new user**
3. Fill in:
   - **Email**: `attendance.officer@school.om`
   - **Password**: `teacher123` (or your TEST_TEACHER_PASSWORD)
   - **Auto Confirm User**: ✅ YES
4. Click **Create user**
5. **Copy the generated UUID** - you'll need it

### 2. Create User Record

Run the user creation migration:

```bash
# In Supabase SQL Editor
psql -f migrations/create_attendance_officer_test_user.sql
```

Or paste the contents of `create_attendance_officer_test_user.sql` into Supabase SQL Editor and run.

### 3. Verify

The migration will output:
- Auth User ID
- School ID
- User details

You should see:
```
Attendance officer user created/updated successfully
Auth User ID: <uuid>
School ID: <id>
```

### 4. Test Login

1. Go to login page
2. Use credentials:
   - **Username**: `attendance.officer@school.om`
   - **Password**: `teacher123`
3. Should redirect to `/dashboard/attendance-officer`

## What Attendance Officer Can Do

- Monitor which teachers have scanned attendance
- View classes missing attendance
- Mark all students absent for missing classes
- Copy attendance from another period
- View attendance rates by grade
- View student period-by-period status by section

## Troubleshooting

### "Auth user not found"
- Create the auth user in Supabase Dashboard first (Step 1)

### "No school found"
- Create a school record first
- Or modify the migration to use a specific school_id

### Can't access dashboard
- Verify role is set to 'attendance_officer' in users table
- Check navigation config includes attendance_officer

### Dashboard shows wrong content
- Clear browser cache
- Check that routing in dashboard-client.tsx separates attendance_officer from absence_officer
