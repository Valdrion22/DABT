# Quick User Creation Guide

## 📝 Step-by-Step Instructions

### Option 1: Manual Creation (Supabase Dashboard)

1. Go to: `https://supabase.com/dashboard/project/YOUR_PROJECT/auth/users`
2. Click **"Add user"**
3. Fill in:
   - **Email:** (from table below)
   - **Password:** (from table below)
   - **Auto Confirm User:** ✅ Check this
4. Click **"Create user"**
5. **Copy the UUID** from the user list
6. Repeat for all 6 users

### Users to Create

| # | Email | Password | Role | Name |
|---|-------|----------|------|------|
| 1 | `ahmed.harthi@school.om` | `Teacher123!` | Teacher | أحمد محمد الحارثي |
| 2 | `fatima.saeedi@school.om` | `Teacher123!` | Teacher | فاطمة علي السعيدي |
| 3 | `mohammed.balushi@school.om` | `Teacher123!` | Teacher | محمد سالم البلوشي |
| 4 | `noura.shehhi@school.om` | `Teacher123!` | Teacher | نورة خالد الشحي |
| 5 | `saeed.maamari@school.om` | `Teacher123!` | Teacher | سعيد أحمد المعمري |
| 6 | `abdullah.hinai@school.om` | `Principal123!` | Principal | عبدالله راشد الهنائي |

### Option 2: Using Supabase API (Faster)

If you have Supabase Service Role Key, you can use this SQL:

```sql
-- This creates users directly in auth.users
-- Run this in Supabase SQL Editor with service role

-- Note: You'll need to use Supabase Auth Admin API for this
-- The SQL below is for reference only

-- Example using Supabase client:
/*
const { data, error } = await supabase.auth.admin.createUser({
  email: 'ahmed.harthi@school.om',
  password: 'Teacher123!',
  email_confirm: true
})
*/
```

## 📋 UUID Tracking Sheet

After creating each user, fill in their UUID:

```
School UUID: _________________________________

Teacher 1 (ahmed.harthi):     _________________________________
Teacher 2 (fatima.saeedi):    _________________________________
Teacher 3 (mohammed.balushi): _________________________________
Teacher 4 (noura.shehhi):     _________________________________
Teacher 5 (saeed.maamari):    _________________________________
Principal (abdullah.hinai):   _________________________________
```

## 🔄 Next Steps

1. ✅ Create all 6 users in Supabase Auth
2. ✅ Copy all UUIDs
3. ✅ Get school UUID from database
4. ✅ Update `11-TEST-DATA-STUDENTS-TEACHERS.sql` with UUIDs
5. ✅ Run the SQL script
6. ✅ Test login with any account

## 🎯 Quick Test

After setup, test login:

```
URL: http://localhost:3000/login
Email: ahmed.harthi@school.om
Password: Teacher123!
```

You should see the teacher dashboard with students!

---

**Time estimate:** 5-10 minutes for manual creation
