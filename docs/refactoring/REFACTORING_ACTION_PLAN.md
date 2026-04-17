# 🚀 DABT v2 — Complete Refactoring Action Plan

**Date:** 2026-04-16  
**Status:** Ready to Execute  
**Priority:** CRITICAL for Production Deployment

---

## 📊 Current State Analysis

### Issues Found
- ❌ **37 files** with mock data references
- ❌ **10 files** with potential missing RLS
- ❌ **8 files** with hardcoded values
- ❌ **9 files** with client-side Supabase queries
- ✅ **0 API routes** (good - using Server Actions)

### Production Readiness Score: **0/100** ❌

---

## 🎯 Phase 1: Cleanup & Remove Useless Files (START HERE)

### 1.1 Delete Obsolete Documentation (Safe to Delete)
```bash
# Archive folder - old code reviews and summaries
rm -rf docs/archive/

# Old completion summaries (keep only latest)
rm -f CLEANUP_COMPLETE_SUMMARY.md
rm -f FINAL_INTEGRATION_SUMMARY.md
rm -f PHASE_1.1_COMPLETION_SUMMARY.md
rm -f REFACTORING_COMPLETE_SUMMARY.md
rm -f UNIFIED_DASHBOARD_IMPLEMENTATION.md

# Old planning docs (already implemented)
rm -f IMPLEMENTATION_CHECKLIST.md
rm -f MIGRATION_CHECKLIST.md
rm -f REFACTORING_PLAN.md
rm -f RESTRUCTURING_INDEX.md
rm -f RESTRUCTURING_PLAN.md
rm -f RESTRUCTURING_README.md
rm -f RESTRUCTURING_SUMMARY.md
rm -f SUPABASE_CLIENT_AUDIT.md
rm -f SUPABASE_INTEGRATION_PLAN.md
rm -f SUPABASE_REFACTORING_PROGRESS.md
```

### 1.2 Delete Test/Debug Files
```bash
# Debug pages
rm -rf src/app/debug-role-switcher/
rm -rf src/app/test-role-switcher/

# Old scripts
rm -f scripts/restructure-project.sh
rm -f scripts/restructure-project.ps1
rm -f scripts/setup-local-build.bat
rm -f scripts/setup-supabase.bat
```

### 1.3 Delete Mock Data Files (CRITICAL)
```bash
# Mock data constants
rm -f src/lib/constants/dashboard-data.ts

# Mock services (if any exist)
# Check and remove after verifying real implementations exist
```

### 1.4 Clean Build Artifacts
```bash
# Next.js build cache
rm -rf .next/

# TypeScript build info
rm -f tsconfig.tsbuildinfo

# Node modules (will reinstall)
# rm -rf node_modules/  # Only if needed
```

---

## 🎯 Phase 2: Fix Critical Security Issues

### 2.1 Enforce RLS on All Queries (CRITICAL)

**Files to Fix:**
1. `src/app/dashboard/scanner/page.tsx`
2. `src/app/dashboard/page.tsx`
3. `src/components/behavior/wizard/step-3-severity.tsx`
4. All other files missing `.eq('school_id', schoolId)`

**Pattern to Apply:**
```typescript
// ❌ BEFORE (Missing RLS)
const { data } = await supabase
  .from('students')
  .select('*')

// ✅ AFTER (With RLS)
const schoolId = await getUserSchoolId()
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId)
```

### 2.2 Remove Hardcoded Values

**Files to Fix:**
1. `src/app/dashboard/behavior/wizard/page.tsx`
2. `src/components/behavior/behavior-form.tsx`
3. `src/components/behavior/behavior-wizard.tsx`

**Pattern:**
```typescript
// ❌ BEFORE
const schoolId = 1

// ✅ AFTER
const schoolId = await getUserSchoolId()
```

---

## 🎯 Phase 3: Convert Client-Side to Server-Side

### 3.1 Move Data Fetching to Server Components

**Files to Refactor:**

#### `src/app/login/page.tsx`
- ❌ Currently: Client component with Supabase auth
- ✅ Target: Use Server Action for login

#### `src/components/principal/tabs/system-tab.tsx`
- ❌ Currently: Client-side data fetching
- ✅ Target: Pass data as props from Server Component

### 3.2 Keep Only Realtime Hooks as Client

**Keep These (Correct Usage):**
- ✅ `src/lib/hooks/use-realtime-attendance.ts`
- ✅ `src/lib/hooks/use-realtime-behavior.ts`
- ✅ `src/lib/hooks/use-realtime-stats.ts`
- ✅ `src/lib/hooks/use-teacher-data.ts`
- ✅ `src/lib/hooks/use-principal-data.ts`

**Why:** These are for real-time subscriptions only (correct pattern)

---

## 🎯 Phase 4: Remove Mock Data References

### 4.1 Files with Mock Data to Clean

**High Priority:**
1. `src/lib/store/scanner-session-store.ts` - Remove mock roster
2. `src/lib/services/period-detection-service.ts` - Remove mockTemplates
3. `src/lib/scanner/qr-decoder.ts` - Remove mock JSON parsing
4. `src/lib/constants/dashboard-data.ts` - DELETE ENTIRE FILE

### 4.2 Update Environment Variables

**In `.env.local`:**
```bash
# Set to false for production
NEXT_PUBLIC_USE_MOCK_DATA=false
NEXT_PUBLIC_DEV_MODE=false

# Remove all mock feature flags
# NEXT_PUBLIC_MOCK_AUTH=false
# NEXT_PUBLIC_MOCK_ATTENDANCE=false
# etc...
```

---

## 🎯 Phase 5: Verify Supabase Integration

### 5.1 Check All Query Files

**Verify these are using Server-side patterns:**
- ✅ `src/lib/queries/students.ts`
- ✅ `src/lib/queries/attendance.ts`
- ✅ `src/lib/queries/behavior.ts`
- ✅ `src/lib/queries/exits.ts`
- ✅ `src/lib/queries/dashboard-stats.ts`

### 5.2 Check All Action Files

**Verify these use `'use server'`:**
- ✅ `src/lib/actions/attendance.ts`
- ✅ `src/lib/actions/behavior.ts`
- ✅ `src/lib/actions/exits.ts`
- ✅ `src/lib/actions/students.ts`

---

## 🎯 Phase 6: Database Schema Verification

### 6.1 Run Supabase Migrations
```bash
# Apply all migrations
cd Supabase/
psql -h your-db-host -U postgres -d postgres -f 01-enums-and-extensions.sql
psql -h your-db-host -U postgres -d postgres -f 02-core-tables.sql
psql -h your-db-host -U postgres -d postgres -f 03-attendance-tables.sql
psql -h your-db-host -U postgres -d postgres -f 04-behavior-tables.sql
psql -h your-db-host -U postgres -d postgres -f 05-exit-tables.sql
psql -h your-db-host -U postgres -d postgres -f 06-schedule-and-system-tables.sql
psql -h your-db-host -U postgres -d postgres -f 07-rls-policies.sql
psql -h your-db-host -U postgres -d postgres -f 08-seed-data.sql
```

### 6.2 Verify RLS Policies
```sql
-- Check all tables have RLS enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Should return TRUE for all tables
```

---

## 🎯 Phase 7: Testing & Validation

### 7.1 Manual Testing Checklist
- [ ] Login with test teacher account
- [ ] View dashboard (no errors)
- [ ] Scan QR code (attendance)
- [ ] Create behavior incident
- [ ] Approve exit request
- [ ] Check real-time updates work
- [ ] Verify multi-tenant isolation (switch schools)

### 7.2 Automated Tests
```bash
npm run test
npm run typecheck
npm run lint
```

---

## 🎯 Phase 8: Performance Optimization

### 8.1 Enable React Cache
- ✅ Already using `cache()` in query functions

### 8.2 Add Indexes (if needed)
```sql
-- Check query performance
EXPLAIN ANALYZE SELECT * FROM students WHERE school_id = 1;

-- Add indexes if needed
CREATE INDEX IF NOT EXISTS idx_students_school_id ON students(school_id);
CREATE INDEX IF NOT EXISTS idx_attendance_school_date ON attendance_logs(school_id, date);
```

---

## 🎯 Phase 9: Deployment Preparation

### 9.1 Environment Variables
```bash
# Production .env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
NEXT_PUBLIC_USE_MOCK_DATA=false
NEXT_PUBLIC_DEV_MODE=false
```

### 9.2 Build & Deploy
```bash
npm run build
npm run start

# Or deploy to Vercel
vercel --prod
```

---

## 📋 Execution Order

### Week 1: Cleanup & Security
1. ✅ **Day 1-2:** Phase 1 (Delete useless files)
2. ✅ **Day 3-4:** Phase 2 (Fix RLS issues)
3. ✅ **Day 5:** Phase 4 (Remove mock data)

### Week 2: Refactoring & Testing
4. ✅ **Day 1-2:** Phase 3 (Convert to server-side)
5. ✅ **Day 3:** Phase 5 (Verify integration)
6. ✅ **Day 4-5:** Phase 7 (Testing)

### Week 3: Deployment
7. ✅ **Day 1-2:** Phase 6 (Database setup)
8. ✅ **Day 3:** Phase 8 (Optimization)
9. ✅ **Day 4-5:** Phase 9 (Deploy to production)

---

## 🚨 Critical Warnings

### DO NOT DELETE:
- ❌ `src/lib/supabase/` - Core Supabase setup
- ❌ `src/lib/queries/` - Data fetching functions
- ❌ `src/lib/actions/` - Server Actions
- ❌ `Supabase/` - Database schema
- ❌ `ARCHITECTURE_GUIDE.md` - Reference documentation

### MUST FIX BEFORE PRODUCTION:
1. All RLS policies must be enforced
2. No hardcoded school_id values
3. No mock data in production
4. All client-side queries moved to server

---

## 📊 Success Metrics

### Target Production Readiness Score: **90+/100**

**Breakdown:**
- Auth Readiness: 95/100 ✅
- RLS Readiness: 95/100 ✅
- Data Consistency: 90/100 ✅
- Architecture Quality: 90/100 ✅

---

## 🆘 Need Help?

Refer to:
- `ARCHITECTURE_GUIDE.md` - Supabase patterns
- `PROJECT_STRUCTURE_AUDIT.md` - Current state analysis
- `Supabase/DEPLOYMENT-READY.md` - Database setup guide

---

**Ready to start? Begin with Phase 1 cleanup! 🚀**
