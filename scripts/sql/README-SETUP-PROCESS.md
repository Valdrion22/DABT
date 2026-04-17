# 🎯 Complete Setup Process - Visual Guide

## The Problem You're Facing

You're getting this error:
```
ERROR: insert or update on table "users" violates foreign key constraint "users_id_fkey"
Key (id)=(82cf25c3-2227-46dc-a607-21987d100069) is not present in table "users"
```

### Why This Happens:

```
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE STRUCTURE                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐         ┌──────────────┐                 │
│  │  auth.users  │◄────────│ public.users │                 │
│  │  (Supabase)  │         │  (Your App)  │                 │
│  └──────────────┘         └──────────────┘                 │
│         ▲                         │                         │
│         │                         │                         │
│         │   FOREIGN KEY           │                         │
│         │   CONSTRAINT            │                         │
│         │                         │                         │
│         └─────────────────────────┘                         │
│                                                              │
│  The public.users table REQUIRES that the ID exists         │
│  in auth.users FIRST!                                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ The Solution: 3-Step Process

### 📍 Step 1: Create Auth Users in Supabase Dashboard

**Where:** https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/auth/users

**What to do:**
1. Click "Add user" button (top right)
2. Select "Create new user"
3. Fill in the form:
   - Email: `ahmed.harthi@school.om`
   - Password: `Teacher123!`
   - ☑ Check "Auto Confirm User"
4. Click "Create user"
5. **IMPORTANT:** The user will appear in the list - you'll see their UUID

**Repeat for all 6 users:**
- ahmed.harthi@school.om → Teacher123!
- fatima.saeedi@school.om → Teacher123!
- mohammed.balushi@school.om → Teacher123!
- noura.shehhi@school.om → Teacher123!
- saeed.maamari@school.om → Teacher123!
- abdullah.hinai@school.om → Principal123!

---

### 📍 Step 2: Get the UUIDs

**Where:** Supabase SQL Editor
**URL:** https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/sql/new

**What to do:**
1. Open the file: `scripts/sql/11-GET-UUIDS-FIRST.sql`
2. Copy ALL the content
3. Paste into Supabase SQL Editor
4. Click "Run"
5. Look at the results:
   - **STEP 1:** Should say "✅ All 6 auth users found!"
   - **STEP 3:** Copy the formatted declarations (6 lines)

**Example output from STEP 3:**
```sql
v_teacher1_uuid UUID := 'abc12345-1234-1234-1234-123456789abc'; -- ahmed.harthi
v_teacher2_uuid UUID := 'def67890-5678-5678-5678-567890abcdef'; -- fatima.saeedi
...
```

---

### 📍 Step 3: Update and Run the Main Script

**What to do:**
1. Open: `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql`
2. Find lines 6-11 (the UUID declarations)
3. **Replace** those 6 lines with what you copied from Step 2
4. Save the file
5. Copy ALL content of the updated file
6. Paste into Supabase SQL Editor
7. Click "Run"
8. Wait for success! ✅

**Expected output:**
```
✅ Added 5 teachers and 1 principal
✅ Added 12 students for Grade 10
✅ Added 12 students for Grade 11
✅ Added 12 students for Grade 12
🎉 SETUP COMPLETE! Total: 36 students, 5 teachers, 1 principal
```

---

## 🎯 Visual Flow

```
┌─────────────────────────────────────────────────────────────┐
│ STEP 1: Create Auth Users                                   │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Supabase Auth Dashboard                                 │ │
│ │ → Add user → Create 6 users                             │ │
│ │ → Each user gets a UUID automatically                   │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ STEP 2: Get UUIDs                                           │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Run: 11-GET-UUIDS-FIRST.sql                             │ │
│ │ → Check: All 6 users found?                             │ │
│ │ → Copy: Formatted UUID declarations                     │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ STEP 3: Run Main Script                                     │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Update: 13-FINAL-TEST-DATA-WITH-UUIDS.sql               │ │
│ │ → Paste the UUIDs from Step 2                           │ │
│ │ → Run the script                                        │ │
│ │ → Creates 36 students + 6 users in public.users         │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ ✅ SUCCESS!                                                  │
│ → Login with: ahmed.harthi / Teacher123!                    │
│ → See 36 students in dashboard                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🐛 Common Issues

### Issue 1: "NO AUTH USERS FOUND"
**Cause:** You haven't created the auth users yet
**Solution:** Go back to Step 1 and create them in Supabase Auth Dashboard

### Issue 2: "Only X users found"
**Cause:** You didn't create all 6 users
**Solution:** Create the missing users in Supabase Auth Dashboard

### Issue 3: "Key (id)=(...) is not present in table users"
**Cause:** The UUIDs in your script don't match the actual auth user UUIDs
**Solution:** Run Step 2 again to get the correct UUIDs, then update the script

### Issue 4: "duplicate key value violates unique constraint"
**Cause:** You already ran the script successfully before
**Solution:** This is actually good! The data is already there. Try logging in.

---

## 📋 Quick Checklist

Before running the main script, verify:

- [ ] Created 6 auth users in Supabase Auth Dashboard
- [ ] All 6 users have "Auto Confirm" checked
- [ ] Ran `11-GET-UUIDS-FIRST.sql` and got "✅ All 6 auth users found!"
- [ ] Copied the formatted UUID declarations from STEP 3
- [ ] Updated `13-FINAL-TEST-DATA-WITH-UUIDS.sql` with the new UUIDs
- [ ] School UUID is correct: `550e8400-e29b-41d4-a716-446655440000`

Now you're ready to run the main script! 🚀

---

## 🎓 Understanding the Database Design

### Why This Two-Table System?

1. **auth.users** (Supabase managed)
   - Handles authentication (login/logout)
   - Stores passwords securely
   - Manages sessions
   - You create users here via Dashboard or API

2. **public.users** (Your app's data)
   - Stores additional user info (name, role, school, etc.)
   - Links to auth.users via the `id` field
   - Your app queries this table for user data

### The Foreign Key Constraint

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ...
);
```

This line means:
- The `id` in `public.users` MUST exist in `auth.users` first
- If you delete a user from `auth.users`, it auto-deletes from `public.users`
- This keeps your data consistent and secure

---

## 📞 Need More Help?

1. Check the error message - it usually tells you exactly what's wrong
2. Run `11-GET-UUIDS-FIRST.sql` to verify auth users exist
3. Check the detailed guide: `STEP-BY-STEP-SETUP.md`
4. Verify login credentials: `LOGIN-CREDENTIALS.md`

---

**You've got this!** 💪 Just follow the 3 steps and you'll have your test data ready!
