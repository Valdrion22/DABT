# ✅ DABT v2 - Production Readiness Implementation Checklist

**Use this checklist to track your progress toward 100/100 production readiness.**

---

## 🔥 PHASE 1: CRITICAL SECURITY (MUST DO FIRST)

### Database Migrations

- [ ] **1.1** Backup current database
  ```bash
  pg_dump -h <host> -U postgres -d postgres > backup_$(date +%Y%m%d).sql
  ```

- [ ] **1.2** Run teachers table migration
  ```bash
  psql -h <host> -U postgres -d postgres -f Supabase/02-core-tables-TEACHERS-FIX.sql
  ```
  - [ ] Verify table created: `SELECT * FROM teachers LIMIT 1;`
  - [ ] Verify indexes created: `\d teachers`
  - [ ] Verify RLS enabled: `SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'teachers';`

- [ ] **1.3** Run RLS policies migration
  ```bash
  psql -h <host> -U postgres -d postgres -f Supabase/07-rls-policies-FIXED.sql
  ```
  - [ ] Verify functions created: `\df public.get_user_school_id`
  - [ ] Test function: `SELECT public.get_user_school_id();`
  - [ ] Verify indexes: `SELECT indexname FROM pg_indexes WHERE tablename = 'teachers';`

### Data Migration

- [ ] **1.4** Migrate existing users to teachers table (if applicable)
  ```sql
  INSERT INTO teachers (user_id, school_id, full_name_ar, full_name_en, email, role, active)
  SELECT id, school_id, full_name_ar, full_name_en, email, role, is_active 
  FROM users
  ON CONFLICT (user_id) DO NOTHING;
  ```

- [ ] **1.5** Create test users
  - [ ] Go to Supabase Dashboard > Authentication > Users
  - [ ] Create user: `teacher1@test.com` (School 1)
  - [ ] Create user: `teacher2@test.com` (School 2)
  - [ ] Add to teachers table with correct school_id

### RLS Testing

- [ ] **1.6** Test RLS functions
  ```sql
  -- Log in as teacher1@test.com, then:
  SELECT public.get_user_school_id(); -- Should return school 1
  SELECT public.get_user_role(); -- Should return 'teacher'
  SELECT public.is_principal_or_admin(); -- Should return false
  ```

- [ ] **1.7** Test multi-tenant isolation
  ```sql
  -- As teacher1@test.com (school 1):
  SELECT COUNT(*) FROM students WHERE school_id = 1; -- Should see results
  SELECT COUNT(*) FROM students WHERE school_id = 2; -- Should see 0
  SELECT COUNT(*) FROM students; -- Should only see school 1
  ```

- [ ] **1.8** Test cross-school write prevention
  ```sql
  -- As teacher1@test.com (school 1):
  INSERT INTO students (school_id, full_name_ar, grade, section) 
  VALUES (2, 'طالب غير مصرح', '10', 'B'); -- Should FAIL
  ```

- [ ] **1.9** Test role-based access
  - [ ] Log in as teacher - verify limited access
  - [ ] Log in as principal - verify elevated access
  - [ ] Log in as admin - verify full access

### Code Updates

- [ ] **1.10** Verify `src/lib/supabase/server.ts` has new auth helpers
  - [ ] `requireAuth()` function exists
  - [ ] `requireRole()` function exists
  - [ ] `requireSchoolAccess()` function exists

- [ ] **1.11** Update server actions (if needed)
  - [ ] `src/lib/actions/attendance.ts` - Already has auth ✅
  - [ ] `src/lib/actions/behavior.ts` - Already has auth ✅
  - [ ] `src/lib/actions/exits.ts` - Already has auth ✅
  - [ ] `src/lib/actions/students.ts` - Already has auth ✅

---

## 📊 PHASE 2: DATA CONSISTENCY

### Remove Mock Data

- [ ] **2.1** Fix `src/lib/services/period-detection-service.ts`
  - [ ] Remove `mockTemplates` object
  - [ ] Create `getScheduleTemplate()` function
  - [ ] Fetch from `schedule_templates` table
  - [ ] Test with real data

- [ ] **2.2** Fix `src/lib/services/principal-api.service.ts`
  - [ ] Remove placeholder attendance rates (line ~354)
  - [ ] Calculate from real attendance_logs
  - [ ] Remove placeholder alert counts (line ~359)
  - [ ] Calculate from real alert_log

- [ ] **2.3** Fix `src/lib/store/scanner-session-store.ts`
  - [ ] Remove hardcoded `schoolId: 1`
  - [ ] Remove hardcoded `grade: 10, section: '7'`
  - [ ] Accept params from server component
  - [ ] Test with different schools/classes

### Remove Hardcoded Values

- [ ] **2.4** Search for hardcoded school IDs
  ```bash
  grep -r "school_id = 1" src/
  grep -r "schoolId: 1" src/
  ```
  - [ ] Fix all occurrences

- [ ] **2.5** Search for hardcoded grades/sections
  ```bash
  grep -r "grade: 10" src/
  grep -r "section: '7'" src/
  ```
  - [ ] Fix all occurrences

### Verify Dashboard Stats

- [ ] **2.6** Test teacher dashboard
  - [ ] Total students count is real
  - [ ] Attendance rate is calculated
  - [ ] Behavior incidents count is real
  - [ ] Exit requests count is real

- [ ] **2.7** Test principal dashboard
  - [ ] All metrics come from database
  - [ ] No placeholder values
  - [ ] Real-time updates work

---

## 🏗️ PHASE 3: ARCHITECTURE CLEANUP

### Real-time Subscriptions

- [ ] **3.1** Verify `use-realtime-attendance.ts`
  - [ ] `schoolId` prop comes from server
  - [ ] Filter: `school_id=eq.${schoolId}` is correct
  - [ ] Test with multiple schools

- [ ] **3.2** Verify `use-realtime-behavior.ts`
  - [ ] `schoolId` prop comes from server
  - [ ] Filter is correct
  - [ ] Test with multiple schools

- [ ] **3.3** Verify `use-realtime-stats.ts`
  - [ ] Subscriptions filter by school_id
  - [ ] Test with multiple schools

### TypeScript Strict Mode

- [ ] **3.4** Enable strict mode in `tsconfig.json`
  ```json
  {
    "compilerOptions": {
      "strict": true,
      "noUncheckedIndexedAccess": true
    }
  }
  ```

- [ ] **3.5** Fix TypeScript errors
  - [ ] Run `npm run build`
  - [ ] Fix all type errors
  - [ ] Verify no `any` types in critical code

---

## 🧪 PHASE 4: TESTING & VERIFICATION

### Unit Tests

- [ ] **4.1** Test RLS helper functions
  - [ ] `get_user_school_id()` returns correct school
  - [ ] `get_user_role()` returns correct role
  - [ ] `is_principal_or_admin()` works correctly

- [ ] **4.2** Test server actions
  - [ ] Attendance submission works
  - [ ] Behavior incident creation works
  - [ ] Exit request approval works
  - [ ] Student updates work

### Integration Tests

- [ ] **4.3** Test authentication flow
  - [ ] User can log in
  - [ ] User is redirected to correct dashboard
  - [ ] Session persists across refreshes
  - [ ] Logout works

- [ ] **4.4** Test multi-tenant isolation
  - [ ] User A cannot see User B's data
  - [ ] User A cannot modify User B's data
  - [ ] URL manipulation doesn't bypass security

- [ ] **4.5** Test role-based access
  - [ ] Teachers have limited access
  - [ ] Principals have elevated access
  - [ ] Admins have full access

### Performance Tests

- [ ] **4.6** Test query performance
  ```sql
  EXPLAIN ANALYZE SELECT * FROM students WHERE school_id = 1;
  -- Should use index scan, not sequential scan
  ```

- [ ] **4.7** Test RLS function performance
  ```sql
  EXPLAIN ANALYZE SELECT public.get_user_school_id();
  -- Should be instant (< 1ms)
  ```

- [ ] **4.8** Load test
  - [ ] Simulate 100 concurrent users
  - [ ] Monitor response times
  - [ ] Check for bottlenecks

### Security Audit

- [ ] **4.9** Verify RLS on all tables
  ```sql
  SELECT tablename, rowsecurity 
  FROM pg_tables 
  WHERE schemaname = 'public' 
  AND rowsecurity = false;
  -- Should return empty (all tables have RLS)
  ```

- [ ] **4.10** Test SQL injection prevention
  - [ ] Try malicious inputs in forms
  - [ ] Verify parameterized queries

- [ ] **4.11** Test XSS prevention
  - [ ] Try script tags in text fields
  - [ ] Verify proper escaping

---

## 🚀 PHASE 5: DEPLOYMENT

### Staging Deployment

- [ ] **5.1** Deploy to staging environment
  ```bash
  npm run build
  # Deploy to staging
  ```

- [ ] **5.2** Run smoke tests
  - [ ] Can log in
  - [ ] Can view dashboard
  - [ ] Can submit attendance
  - [ ] Can create behavior incident
  - [ ] Can approve exit request

- [ ] **5.3** Run full test suite
  ```bash
  npm run test
  ```

### Production Deployment

- [ ] **5.4** Final security review
  - [ ] All RLS policies tested
  - [ ] All mock data removed
  - [ ] All hardcoded values removed
  - [ ] Authentication enforced everywhere

- [ ] **5.5** Backup production database
  ```bash
  pg_dump -h <prod-host> -U postgres -d postgres > prod_backup_$(date +%Y%m%d).sql
  ```

- [ ] **5.6** Run migrations on production
  ```bash
  psql -h <prod-host> -U postgres -d postgres -f Supabase/02-core-tables-TEACHERS-FIX.sql
  psql -h <prod-host> -U postgres -d postgres -f Supabase/07-rls-policies-FIXED.sql
  ```

- [ ] **5.7** Deploy application
  ```bash
  npm run build
  # Deploy to production
  ```

- [ ] **5.8** Verify production deployment
  - [ ] Health check passes
  - [ ] Can log in
  - [ ] Dashboard loads
  - [ ] Real-time updates work

### Post-Deployment

- [ ] **5.9** Monitor logs
  - [ ] Check for errors
  - [ ] Monitor performance
  - [ ] Watch for security issues

- [ ] **5.10** User acceptance testing
  - [ ] Get feedback from teachers
  - [ ] Get feedback from principals
  - [ ] Address any issues

---

## 📈 FINAL VERIFICATION

### Production Readiness Scores

- [ ] **Auth Readiness:** 100/100
  - [ ] All auth checks in place
  - [ ] Session management works
  - [ ] Role-based access works

- [ ] **RLS Readiness:** 100/100
  - [ ] All tables have RLS
  - [ ] Multi-tenant isolation verified
  - [ ] No cross-school data leakage

- [ ] **Data Consistency:** 100/100
  - [ ] No mock data
  - [ ] No hardcoded values
  - [ ] All stats from real queries

- [ ] **Architecture Quality:** 100/100
  - [ ] Server Components for reads
  - [ ] Server Actions for writes
  - [ ] Real-time where needed
  - [ ] No API routes

### Final Checklist

- [ ] **All critical issues fixed**
- [ ] **All tests passing**
- [ ] **Security audit completed**
- [ ] **Performance acceptable**
- [ ] **Documentation updated**
- [ ] **Team trained**

---

## 🎉 COMPLETION

When all items are checked:

✅ **DABT v2 is 100/100 Production Ready!**

You can now safely deploy to production and onboard real schools.

---

**Last Updated:** 2026-04-16  
**Version:** 1.0  
**Status:** Ready for Use
