# 🚀 Step-by-Step: Create Test Users

## ⚠️ IMPORTANT: You Must Create Auth Users FIRST!

The error you're seeing happens because:
- The `users` table has a foreign key to `auth.users`
- Auth users MUST exist BEFORE we can insert into the `users` table
- You need to create 6 auth users in Supabase Auth Dashboard

---

## 📋 Step 1: Create Auth Users in Supabase

### Go to Auth Dashboard
1. Open: https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/auth/users
2. Click "Add user" button (top right)
3. Select "Create new user"

### Create These 6 Users:

#### User 1: Teacher - Ahmed Al-Harthi
```
Email: ahmed.harthi@school.om
Password: Teacher123!
☑ Auto Confirm User
```
**After creating, COPY THE UUID!**

#### User 2: Teacher - Fatima Al-Saeedi
```
Email: fatima.saeedi@school.om
Password: Teacher123!
☑ Auto Confirm User
```
**After creating, COPY THE UUID!**

#### User 3: Teacher - Mohammed Al-Balushi
```
Email: mohammed.balushi@school.om
Password: Teacher123!
☑ Auto Confirm User
```
**After creating, COPY THE UUID!**

#### User 4: Teacher - Noura Al-Shehhi
```
Email: noura.shehhi@school.om
Password: Teacher123!
☑ Auto Confirm User
```
**After creating, COPY THE UUID!**

#### User 5: Teacher - Saeed Al-Maamari
```
Email: saeed.maamari@school.om
Password: Teacher123!
☑ Auto Confirm User
```
**After creating, COPY THE UUID!**

#### User 6: Principal - Abdullah Al-Hinai
```
Email: abdullah.hinai@school.om
Password: Principal123!
☑ Auto Confirm User
```
**After creating, COPY THE UUID!**

---

## 📋 Step 2: Update the SQL Script with UUIDs

### Option A: Use the Script Generator (Recommended)

1. Open: `scripts/sql/11-GET-UUIDS-FIRST.sql`
2. Run it in Supabase SQL Editor
3. It will show you all the UUIDs
4. Copy the output and use it to update `13-FINAL-TEST-DATA-WITH-UUIDS.sql`

### Option B: Manual Update

1. Open: `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql`
2. Find these lines (around line 6-11):
```sql
v_teacher1_uuid UUID := '82cf25c3-2227-46dc-a607-21987d100069'; -- ahmed.harthi
v_teacher2_uuid UUID := 'f015a6ef-8d6b-49c8-936d-3ad4958fb9d6'; -- fatima.saeedi
v_teacher3_uuid UUID := '447552a7-9c45-4dc3-b281-4dfa41a6ea23'; -- mohammed.balushi
v_teacher4_uuid UUID := '9e6252bd-0f8c-46a1-bdc9-fb869135891d'; -- noura.shehhi
v_teacher5_uuid UUID := '8914078b-40b1-4da7-abe4-13fc3e97684b'; -- saeed.maamari
v_principal_uuid UUID := 'd10e58b3-bbcf-4ea4-a172-27af2d6663be'; -- abdullah.hinai
```
3. Replace each UUID with the ones you copied from Supabase Auth

---

## 📋 Step 3: Run the SQL Script

1. Open Supabase SQL Editor: https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/sql/new
2. Copy ALL content from `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql`
3. Paste into SQL Editor
4. Click "Run"
5. Wait for success messages

---

## 📋 Step 4: Verify Everything Works

### Check Students Count
```sql
SELECT COUNT(*) FROM students WHERE is_active = true;
-- Should return: 36
```

### Check Users Count
```sql
SELECT COUNT(*) FROM users WHERE is_active = true;
-- Should return: 6
```

### Check by Grade
```sql
SELECT grade, section, COUNT(*) as count
FROM students
WHERE is_active = true
GROUP BY grade, section
ORDER BY grade;
-- Should show: 12 students per grade (10, 11, 12)
```

---

## 📋 Step 5: Test Login

1. Go to: http://localhost:3000/login
2. Try logging in:
   - Username: `ahmed.harthi`
   - Password: `Teacher123!`
3. You should see the teacher dashboard with 36 students!

---

## 🐛 Troubleshooting

### Error: "Key (id)=(...) is not present in table users"
**Solution:** You didn't create the auth users first! Go back to Step 1.

### Error: "duplicate key value violates unique constraint"
**Solution:** The auth users already exist. Just update the UUIDs in the script to match the existing ones.

### Can't find the UUIDs?
**Solution:** Run this query in Supabase SQL Editor:
```sql
SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 10;
```

### Students not showing in dashboard?
**Solution:** Check if RLS policies are enabled:
```sql
-- Check if students exist
SELECT COUNT(*) FROM students;

-- Check if you can see them (as the logged-in user)
SELECT * FROM students LIMIT 5;
```

---

## ✅ Success Checklist

- [ ] Created 6 auth users in Supabase Auth Dashboard
- [ ] Copied all 6 UUIDs
- [ ] Updated SQL script with correct UUIDs
- [ ] Ran SQL script successfully
- [ ] Verified 36 students created
- [ ] Verified 6 users created
- [ ] Successfully logged in with `ahmed.harthi`
- [ ] Can see students in dashboard

---

## 🎯 Quick Reference

### Auth Users to Create:
1. ahmed.harthi@school.om → Teacher123!
2. fatima.saeedi@school.om → Teacher123!
3. mohammed.balushi@school.om → Teacher123!
4. noura.shehhi@school.om → Teacher123!
5. saeed.maamari@school.om → Teacher123!
6. abdullah.hinai@school.om → Principal123!

### Files to Use:
1. Create auth users → Supabase Auth Dashboard
2. Get UUIDs → `11-GET-UUIDS-FIRST.sql`
3. Run main script → `13-FINAL-TEST-DATA-WITH-UUIDS.sql`
4. Check credentials → `LOGIN-CREDENTIALS.md`

---

**Need help?** Check the error message carefully - it usually tells you exactly what's wrong!
