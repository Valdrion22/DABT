# 🚀 Quick Start: DABT v2 Refactoring

**Start Here** → Complete refactoring in 3 weeks

---

## ⚡ Step 1: Cleanup (Do This First!)

### Option A: Dry Run (Safe - See What Will Be Deleted)
```powershell
.\cleanup-useless-files.ps1 -DryRun
```

### Option B: Actual Cleanup (Creates Backup)
```powershell
.\cleanup-useless-files.ps1
```

### Option C: Cleanup Without Backup (Fastest)
```powershell
.\cleanup-useless-files.ps1 -NoBackup
```

**What Gets Deleted:**
- ✓ 20+ obsolete documentation files
- ✓ Test/debug pages
- ✓ Old scripts
- ✓ Build artifacts (.next, etc.)
- ✓ Temporary files (.DS_Store, Thumbs.db)

---

## ⚡ Step 2: Verify Build Still Works

```bash
# Clean install
npm install

# Type check
npm run typecheck

# Build
npm run build

# Run dev server
npm run dev
```

**Expected:** Should build without errors

---

## ⚡ Step 3: Fix Critical Security Issues

### 3.1 Find Files Missing RLS

```bash
# Search for queries without school_id filter
grep -r "\.from(" src/lib/queries/ | grep -v "school_id"
```

### 3.2 Fix Pattern

**Before (❌ Insecure):**
```typescript
const { data } = await supabase
  .from('students')
  .select('*')
```

**After (✅ Secure):**
```typescript
const schoolId = await getUserSchoolId()
const { data } = await supabase
  .from('students')
  .select('*')
  .eq('school_id', schoolId)
```

### 3.3 Files to Fix (Priority Order)

1. `src/app/dashboard/scanner/page.tsx`
2. `src/app/dashboard/page.tsx`
3. `src/components/behavior/wizard/step-3-severity.tsx`
4. Check all files in `src/lib/queries/`

---

## ⚡ Step 4: Remove Mock Data

### 4.1 Delete Mock Data File
```bash
rm src/lib/constants/dashboard-data.ts
```

### 4.2 Update Environment
```bash
# Edit .env.local
NEXT_PUBLIC_USE_MOCK_DATA=false
NEXT_PUBLIC_DEV_MODE=false
```

### 4.3 Remove Mock References

**Files to clean:**
- `src/lib/store/scanner-session-store.ts`
- `src/lib/services/period-detection-service.ts`
- `src/lib/scanner/qr-decoder.ts`

---

## ⚡ Step 5: Test Everything

### 5.1 Manual Testing
```bash
npm run dev
```

**Test Checklist:**
- [ ] Login works
- [ ] Dashboard loads
- [ ] QR scanner works
- [ ] Behavior incidents work
- [ ] Exit requests work
- [ ] Real-time updates work

### 5.2 Automated Testing
```bash
npm run test
npm run lint
npm run typecheck
```

---

## 📊 Progress Tracker

### Week 1: Cleanup & Security
- [ ] Day 1: Run cleanup script
- [ ] Day 2: Verify build works
- [ ] Day 3: Fix RLS issues (files 1-5)
- [ ] Day 4: Fix RLS issues (files 6-10)
- [ ] Day 5: Remove mock data

### Week 2: Testing & Verification
- [ ] Day 1: Manual testing
- [ ] Day 2: Fix bugs found
- [ ] Day 3: Automated testing
- [ ] Day 4: Performance testing
- [ ] Day 5: Security audit

### Week 3: Deployment
- [ ] Day 1: Setup production database
- [ ] Day 2: Run migrations
- [ ] Day 3: Deploy to staging
- [ ] Day 4: Final testing
- [ ] Day 5: Deploy to production

---

## 🆘 Common Issues & Solutions

### Issue: Build Fails After Cleanup
**Solution:**
```bash
rm -rf node_modules .next
npm install
npm run build
```

### Issue: TypeScript Errors
**Solution:**
```bash
npm run typecheck
# Fix errors one by one
```

### Issue: Missing school_id
**Solution:**
```typescript
import { getUserSchoolId } from '@/lib/supabase/server'
const schoolId = await getUserSchoolId()
```

### Issue: Mock Data Still Showing
**Solution:**
1. Check `.env.local` has `NEXT_PUBLIC_USE_MOCK_DATA=false`
2. Restart dev server
3. Clear browser cache

---

## 📚 Reference Documents

- **Full Plan:** `REFACTORING_ACTION_PLAN.md`
- **Architecture:** `ARCHITECTURE_GUIDE.md`
- **Current State:** `PROJECT_STRUCTURE_AUDIT.md`
- **Database:** `Supabase/DEPLOYMENT-READY.md`

---

## ✅ Success Criteria

**Before Production:**
- ✅ No mock data in code
- ✅ All queries have RLS (school_id filter)
- ✅ No hardcoded values
- ✅ All tests pass
- ✅ Build succeeds
- ✅ Manual testing complete

**Production Readiness Score Target:** 90+/100

---

## 🚀 Ready to Start?

```powershell
# Step 1: Cleanup
.\cleanup-useless-files.ps1 -DryRun

# Step 2: Review what will be deleted
# If OK, run without -DryRun

# Step 3: Start refactoring!
```

**Good luck! 🎉**
