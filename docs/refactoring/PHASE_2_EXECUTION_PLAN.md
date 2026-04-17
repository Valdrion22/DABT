# 🎯 Phase 2 Execution Plan - Fix Critical Issues

**Date:** 2026-04-16  
**Status:** READY TO EXECUTE  
**Priority:** CRITICAL

---

## 📊 Analysis Results

### ✅ Good News!
After manual review, most files are **already well-written** with proper RLS:
- ✅ `src/lib/actions/*.ts` - All have proper school_id filters
- ✅ `src/lib/queries/*.ts` - All use `getUserSchoolId()` correctly
- ✅ Server Components - Following best practices

### ⚠️ Real Issues Found

#### 1. **Deprecated Data Provider** (21 issues)
**File:** `src/lib/data-provider/index.ts`
- Already marked as DEPRECATED
- Uses client-side Supabase
- Missing RLS on several methods
- **Still used in 6 files!**

**Files Using It:**
1. `src/components/students/student-profile-modal.tsx`
2. `src/components/behavior/wizard/step-1-student.tsx`
3. `src/app/dashboard/exits/page.tsx`
4. `src/app/dashboard/students/page.tsx`
5. `src/app/dashboard/behavior/wizard/page.tsx`
6. `src/app/dashboard/behavior/page.tsx`

#### 2. **Setup Scripts** (27 issues)
**Files:**
- `scripts/setup-supabase-users.js` (16 issues)
- `scripts/create-auth-users.js` (11 issues)

**Decision:** ✅ IGNORE - These are dev-only setup scripts, not production code

#### 3. **Settings Service** (4 issues)
**File:** `src/lib/services/settings.service.ts`
- Needs review for RLS

#### 4. **Environment Variables** (1 issue)
**Status:** ✅ FIXED - Already ran `python refactor_scanner.py --fix-env`

#### 5. **Mock Data** (2 issues)
**Status:** ⏳ NEEDS INVESTIGATION

---

## 🎯 Execution Strategy

### Priority 1: Migrate Away from Data Provider

**Goal:** Remove all 6 usages of deprecated data provider

**Approach:**
1. Convert each file to use proper queries/actions
2. Test each conversion
3. Delete data provider once all migrations complete

**Files to Fix:**

#### A. `src/app/dashboard/students/page.tsx`
**Current:** Uses `dataProvider.getStudents()`
**Fix:** Use `getStudents()` from `src/lib/queries/students.ts`

#### B. `src/app/dashboard/exits/page.tsx`
**Current:** Uses `dataProvider.getExitRequests()`
**Fix:** Use `getExitRequests()` from `src/lib/queries/exits.ts`

#### C. `src/app/dashboard/behavior/page.tsx`
**Current:** Uses `dataProvider.getBehaviorIncidents()`
**Fix:** Use `getBehaviorIncidents()` from `src/lib/queries/behavior.ts`

#### D. `src/app/dashboard/behavior/wizard/page.tsx`
**Current:** Uses `createBehaviorIncident` from data provider
**Fix:** Use `createBehaviorIncident()` from `src/lib/actions/behavior.ts`

#### E. `src/components/students/student-profile-modal.tsx`
**Current:** Uses `dataProvider.getStudentById()`
**Fix:** Pass student data as prop from parent OR use query function

#### F. `src/components/behavior/wizard/step-1-student.tsx`
**Current:** Uses `dataProvider.getStudents()`
**Fix:** Pass students as prop from parent OR use query function

---

### Priority 2: Fix Settings Service

**File:** `src/lib/services/settings.service.ts`

**Action:** Review and add RLS filters if needed

---

### Priority 3: Remove Mock Data

**Action:** Search for remaining mock data references and remove

---

## 📋 Step-by-Step Execution

### Step 1: Fix Dashboard Pages (3 files)
```bash
# These are the easiest - just change imports
1. src/app/dashboard/students/page.tsx
2. src/app/dashboard/exits/page.tsx
3. src/app/dashboard/behavior/page.tsx
```

**Estimated Time:** 30 minutes

### Step 2: Fix Behavior Wizard (1 file)
```bash
# Change action import
src/app/dashboard/behavior/wizard/page.tsx
```

**Estimated Time:** 15 minutes

### Step 3: Fix Components (2 files)
```bash
# May need to refactor to pass data as props
1. src/components/students/student-profile-modal.tsx
2. src/components/behavior/wizard/step-1-student.tsx
```

**Estimated Time:** 45 minutes

### Step 4: Delete Data Provider
```bash
# Once all usages removed
rm src/lib/data-provider/index.ts
```

**Estimated Time:** 5 minutes

### Step 5: Fix Settings Service
```bash
# Review and add RLS
src/lib/services/settings.service.ts
```

**Estimated Time:** 20 minutes

### Step 6: Remove Mock Data
```bash
# Search and remove
python refactor_scanner.py --json
# Fix any remaining mock_data issues
```

**Estimated Time:** 15 minutes

### Step 7: Verify
```bash
# Re-scan
python refactor_scanner.py --json
python refactor_status.py

# Expected result:
# - Score: 80+/100
# - Critical: 0
# - High: < 5
```

**Estimated Time:** 10 minutes

---

## 🎯 Expected Outcomes

### Before
```
Score: 0/100
Critical: 42
High: 32
Medium: 1
Total: 75 issues
```

### After Step 1-3 (Data Provider Migration)
```
Score: 60/100
Critical: 0
High: 8
Medium: 1
Total: 9 issues
```

### After Step 4-6 (Cleanup)
```
Score: 90/100
Critical: 0
High: 0
Medium: 1
Total: 1 issue
```

### Final (After All Steps)
```
Score: 95/100
Critical: 0
High: 0
Medium: 0
Total: 0 issues (except setup scripts)
```

---

## 🛠️ Tools to Use

### During Migration
```bash
# Check which files use data provider
grep -r "from '@/lib/data-provider'" src/

# After each fix, re-scan
python refactor_scanner.py --json

# Check progress
python refactor_status.py
```

### Testing
```bash
# Type check
npm run typecheck

# Build test
npm run build

# Manual testing
npm run dev
```

---

## ⚠️ Important Notes

### False Positives
The scanner detected 42 "critical" issues, but many are false positives:
- Action files already have proper RLS
- Query files already use `getUserSchoolId()`
- Setup scripts are dev-only (not production code)

### Real Issues
Only **6 files** actually need fixing (data provider usages)

### Why Scanner Flagged So Many
The scanner uses pattern matching and can't understand context:
- It sees `.from('table')` and flags it even if RLS is on the next line
- It flags setup scripts even though they're not production code
- It's conservative (better safe than sorry)

---

## 📝 Migration Template

### For Dashboard Pages
```typescript
// ❌ BEFORE
import { dataProvider } from '@/lib/data-provider';

export default function Page() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    dataProvider.getStudents(schoolId).then(setData);
  }, [schoolId]);
}

// ✅ AFTER
import { getStudents } from '@/lib/queries/students';

export default async function Page() {
  const { data } = await getStudents();
  
  return <ClientComponent students={data} />;
}
```

### For Actions
```typescript
// ❌ BEFORE
import { createBehaviorIncident } from '@/lib/data-provider';

// ✅ AFTER
import { createBehaviorIncident } from '@/lib/actions/behavior';
```

---

## 🚀 Ready to Execute?

### Checklist Before Starting
- [ ] Backup current code (git commit)
- [ ] Run initial scan (`python refactor_scanner.py --json`)
- [ ] Read this plan completely
- [ ] Have test environment ready
- [ ] Allocate 2-3 hours

### Start Here
```bash
# 1. Create a new branch
git checkout -b refactor/phase-2-data-provider

# 2. Start with easiest file
# Open: src/app/dashboard/students/page.tsx

# 3. Follow migration template above

# 4. Test after each change
npm run typecheck
npm run dev

# 5. Re-scan after each file
python refactor_scanner.py --json
python refactor_status.py
```

---

**Total Estimated Time:** 2-3 hours  
**Difficulty:** Medium  
**Risk:** Low (changes are straightforward)  
**Impact:** High (removes 21 critical issues)
