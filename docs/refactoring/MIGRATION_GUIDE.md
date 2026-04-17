# 🚀 DABT v2 - Quick Migration Guide

**Status:** ✅ Ready to Execute  
**Time Required:** 15-30 minutes  
**Risk Level:** 🟡 Medium (includes database changes)

---

## 📋 PRE-MIGRATION CHECKLIST

Before running any migrations:

- [ ] **Backup your database**
  ```bash
  pg_dump -h YOUR_HOST -U postgres -d postgres > backup_$(date +%Y%m%d_%H%M%S).sql
  ```

- [ ] **Verify you have database access**
  ```bash
  psql -h YOUR_HOST -U postgres -d postgres -c "SELECT version();"
  ```

- [ ] **Check if teachers table exists**
  ```bash
  psql -h YOUR_HOST -U postgres -d postgres -c "SELECT COUNT(*) FROM teachers;"
  ```
  - If error "relation does not exist" → Run Migration 1 first
  - If returns a number → Teachers table exists, skip Migration 1

---

## 🎯 MIGRATION SEQUENCE

### Migration 1: Create Teachers Table (if needed)

**Run this ONLY if teachers table doesn't exist**

```bash
psql -h YOUR_HOST -U postgres -d postgres -f Supabase/02-core-tables-TEACHERS-FIX.sql
```

**Expected Output:**
```
NOTICE: Teachers table does not exist - creating now
CREATE TABLE
CREATE INDEX
CREATE INDEX
...
NOTICE: SUCCESS: Teachers table is properly configured
```

**Verification:**
```bash
psql -h YOUR_HOST -U postgres -d postgres -c "SELECT * FROM teachers LIMIT 1;"
```

---

### Migration 2: Fix RLS Policies (REQUIRED)

**Run this for everyone**

```bash
psql -h YOUR_HOST -U postgres -d postgres -f Supabase/MIGRATION-01-fix-rls-policies.sql
```

**Expected Output:**
```
BEGIN
DROP FUNCTION
DROP FUNCTION
...
CREATE FUNCTION
CREATE POLICY
...
NOTICE: ✅ RLS Migration Complete!
NOTICE: Functions recreated successfully
NOTICE: All policies recreated successfully
COMMIT
```

**Verification:**
```bash
psql -h YOUR_HOST -U postgres -d postgres -c "
SELECT 
  proname as function_name,
  prosrc as source_code
FROM pg_proc 
WHERE proname = 'get_user_school_id';
"
```

Should show the new function that queries the teachers table.

---

## 🧪 POST-MIGRATION TESTING

### Test 1: Create Test Users

1. **Go to Supabase Dashboard**
   - Navigate to: Authentication > Users
   - Click "Add user"

2. **Create 2 test users:**
   - User 1: `teacher1@test.com` / `TestPass123!`
   - User 2: `teacher2@test.com` / `TestPass123!`

3. **Note their UUIDs** (you'll need them for the next step)

### Test 2: Add Users to Teachers Table

```sql
-- Replace USER_1_UUID and USER_2_UUID with actual UUIDs from Supabase Dashboard

INSERT INTO teachers (user_id, school_id, full_name_ar, full_name_en, email, role, active)
VALUES 
  ('USER_1_UUID', 1, 'معلم اختبار 1', 'Test Teacher 1', 'teacher1@test.com', 'teacher', true),
  ('USER_2_UUID', 2, 'معلم اختبار 2', 'Test Teacher 2', 'teacher2@test.com', 'teacher', true);
```

Run this:
```bash
psql -h YOUR_HOST -U postgres -d postgres -c "
INSERT INTO teachers (user_id, school_id, full_name_ar, full_name_en, email, role, active)
VALUES 
  ('YOUR_USER_1_UUID', 1, 'معلم اختبار 1', 'Test Teacher 1', 'teacher1@test.com', 'teacher', true),
  ('YOUR_USER_2_UUID', 2, 'معلم اختبار 2', 'Test Teacher 2', 'teacher2@test.com', 'teacher', true);
"
```

### Test 3: Verify Multi-Tenant Isolation

**Important:** You need to test this from your application, not from psql directly, because RLS uses the authenticated user context.

1. **Log in as teacher1@test.com**
2. **Open browser console and run:**
   ```javascript
   // Should see only school 1 students
   const { data, error } = await supabase
     .from('students')
     .select('*');
   console.log('Students:', data);
   console.log('All should have school_id = 1');
   ```

3. **Try to access school 2 data:**
   ```javascript
   // Should return empty array
   const { data, error } = await supabase
     .from('students')
     .select('*')
     .eq('school_id', 2);
   console.log('School 2 students:', data); // Should be []
   ```

4. **Log out and log in as teacher2@test.com**
5. **Repeat the test** - should only see school 2 students

---

## ✅ SUCCESS CRITERIA

Migration is successful if:

- [ ] ✅ Teachers table exists and has data
- [ ] ✅ RLS functions use database lookup (not JWT)
- [ ] ✅ All policies recreated successfully
- [ ] ✅ Test users can log in
- [ ] ✅ Users can only see their own school's data
- [ ] ✅ Users cannot access other schools' data
- [ ] ✅ No errors in application logs

---

## 🚨 TROUBLESHOOTING

### Issue: "relation teachers does not exist"

**Solution:** Run Migration 1 first:
```bash
psql -h YOUR_HOST -U postgres -d postgres -f Supabase/02-core-tables-TEACHERS-FIX.sql
```

### Issue: "cannot drop function ... because other objects depend on it"

**Solution:** This is expected! The migration script uses CASCADE to handle this. Just run:
```bash
psql -h YOUR_HOST -U postgres -d postgres -f Supabase/MIGRATION-01-fix-rls-policies.sql
```

### Issue: "permission denied for table teachers"

**Solution:** Grant permissions:
```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON teachers TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE teachers_id_seq TO authenticated;
```

### Issue: Users can see all schools' data

**Possible causes:**
1. RLS not enabled on table
2. User not in teachers table
3. Functions returning NULL

**Debug:**
```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'students';

-- Check if user is in teachers table
SELECT * FROM teachers WHERE email = 'teacher1@test.com';

-- Test function (as authenticated user)
SELECT public.get_user_school_id();
```

---

## 🔄 ROLLBACK PROCEDURE

If something goes wrong:

### Option 1: Restore from Backup

```bash
psql -h YOUR_HOST -U postgres -d postgres < backup_YYYYMMDD_HHMMSS.sql
```

### Option 2: Revert RLS Functions

```bash
# Re-run the original RLS policies
psql -h YOUR_HOST -U postgres -d postgres -f Supabase/07-rls-policies.sql
```

**Note:** This will restore the broken JWT-based functions, but at least your database will be in a known state.

---

## 📞 NEXT STEPS AFTER MIGRATION

Once migration is successful:

1. **Remove Mock Data** (see Phase 2 in PRODUCTION_READINESS_UPGRADE_PLAN.md)
2. **Update Server Actions** (add requireAuth() calls)
3. **Test Real-time Subscriptions** (verify school_id filtering)
4. **Deploy to Staging** (test with real users)
5. **Deploy to Production** (after full testing)

---

## 📚 RELATED DOCUMENTS

- **PRODUCTION_READINESS_UPGRADE_PLAN.md** - Complete upgrade guide
- **PRODUCTION_UPGRADE_SUMMARY.md** - Executive summary
- **IMPLEMENTATION_CHECKLIST.md** - Detailed checklist
- **Supabase/MIGRATION-01-fix-rls-policies.sql** - RLS migration script
- **Supabase/02-core-tables-TEACHERS-FIX.sql** - Teachers table creation

---

**Status:** ✅ Ready to Execute  
**Last Updated:** 2026-04-16  
**Version:** 1.0
