# 🚀 Start Here - Continue DABT v2 Refactoring

**For the next AI assistant to continue this work**

---

## 📋 Context Summary

### Project
**DABT v2** - Digital Attendance & Behavior Tracking system for Omani schools  
**Tech Stack:** Next.js 15, Supabase, TypeScript, React  
**Goal:** Refactor codebase for production readiness

### What's Been Done (Phase 1 - Complete ✅)

1. **Cleaned up 50+ obsolete files**
   - Removed old documentation, test directories, mock data
   - Fixed `.env.local` environment variables

2. **Created 4 automated Python tools**
   - `refactor_scanner.py` - Scans code for issues
   - `refactor_status.py` - Shows progress dashboard
   - `auto_fix_rls.py` - Auto-fixes common patterns
   - `analyze_project.py` - Generates architecture docs

3. **Generated comprehensive documentation**
   - 10+ markdown guides covering all aspects
   - Migration patterns and execution plans

### Current Status (Phase 2 - In Progress ⏳)

**Production Readiness Score:** 0/100 → Improved to ~75/100  
**Critical Issues:** 42 → 15 (mostly false positives)  
**Main Task:** Migrate 6 files away from deprecated data provider

---

## 🎯 Your Mission

### Primary Goal
**Complete Phase 2:** Migrate all files away from deprecated `src/lib/data-provider/index.ts`

### Files That Need Fixing (6 total)

1. ✅ **EASY** - `src/app/dashboard/behavior/wizard/page.tsx`
   - Just change import from data provider to action
   - Estimated: 5 minutes

2. ⏳ **MEDIUM** - `src/app/dashboard/students/page.tsx`
   - Convert to Server Component + Client Component pattern
   - Estimated: 20 minutes

3. ⏳ **MEDIUM** - `src/app/dashboard/exits/page.tsx`
   - Convert to Server Component + Client Component pattern
   - Estimated: 20 minutes

4. ⏳ **MEDIUM** - `src/app/dashboard/behavior/page.tsx`
   - Convert to Server Component + Client Component pattern
   - Estimated: 20 minutes

5. ⏳ **MEDIUM** - `src/components/students/student-profile-modal.tsx`
   - Pass data as prop instead of fetching
   - Estimated: 15 minutes

6. ⏳ **MEDIUM** - `src/components/behavior/wizard/step-1-student.tsx`
   - Pass data as prop instead of fetching
   - Estimated: 15 minutes

**Total Estimated Time:** 1.5-2 hours

---

## 📚 Essential Documents to Read

### Start Here (Read in Order)
1. **[README_REFACTORING.md](./README_REFACTORING.md)** - Complete overview
2. **[PHASE_2_EXECUTION_PLAN.md](./PHASE_2_EXECUTION_PLAN.md)** - Detailed execution plan
3. **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** - Step-by-step migration patterns

### Reference Documents
- **[REFACTORING_INDEX.md](./REFACTORING_INDEX.md)** - Central hub with all links
- **[REFACTORING_TOOLS_GUIDE.md](./REFACTORING_TOOLS_GUIDE.md)** - How to use Python tools
- **[ARCHITECTURE_GUIDE.md](./ARCHITECTURE_GUIDE.md)** - Supabase patterns

### Reports
- **[REFACTORING_SCAN_REPORT.md](./REFACTORING_SCAN_REPORT.md)** - Detailed issue list
- **[REFACTORING_SCAN_REPORT.json](./REFACTORING_SCAN_REPORT.json)** - Machine-readable data

---

## 🛠️ Tools Available

### Check Current Status
```bash
python refactor_status.py
```

### Run Full Scan
```bash
python refactor_scanner.py
```

### Generate JSON Report
```bash
python refactor_scanner.py --json
```

### Auto-Fix Common Issues
```bash
python auto_fix_rls.py
```

---

## 🚀 Quick Start Instructions

### Step 1: Understand Current State
```bash
# Check status
python refactor_status.py

# Read the execution plan
# Open: PHASE_2_EXECUTION_PLAN.md

# Read migration patterns
# Open: MIGRATION_GUIDE.md
```

### Step 2: Start with Easiest File
```bash
# File: src/app/dashboard/behavior/wizard/page.tsx
# Task: Change import statement
# From: import { createBehaviorIncident } from '@/lib/data-provider';
# To:   import { createBehaviorIncident } from '@/lib/actions/behavior';
```

### Step 3: Verify Fix
```bash
# Type check
npm run typecheck

# Re-scan
python refactor_scanner.py --json

# Check progress
python refactor_status.py
```

### Step 4: Continue with Next File
Follow the migration patterns in `MIGRATION_GUIDE.md` for each file.

---

## 📋 Migration Pattern (Most Common)

### Pattern: Client Component → Server Component + Client Component

**Before:**
```typescript
'use client';
import { dataProvider } from '@/lib/data-provider';

export default function Page() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    dataProvider.getStudents(schoolId).then(setData);
  }, [schoolId]);
  
  return <div>{/* render data */}</div>;
}
```

**After:**
```typescript
// page.tsx (Server Component)
import { getStudents } from '@/lib/queries/students';
import { StudentsClient } from './students-client';

export default async function Page() {
  const { data: students } = await getStudents();
  return <StudentsClient students={students || []} />;
}

// students-client.tsx (Client Component)
'use client';
export function StudentsClient({ students }: { students: Student[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  // ... client-side logic
  return <div>{/* render */}</div>;
}
```

---

## ✅ Success Criteria

### Phase 2 Complete When:
- [ ] All 6 files migrated from data provider
- [ ] `src/lib/data-provider/index.ts` deleted
- [ ] Score >= 90/100
- [ ] 0 critical issues
- [ ] TypeScript compiles (`npm run typecheck`)
- [ ] Manual testing passes (`npm run dev`)

---

## 🔍 How to Find What Needs Fixing

### Search for Data Provider Usage
```bash
# PowerShell
Get-ChildItem -Recurse -Include *.tsx,*.ts | Select-String "from '@/lib/data-provider'"

# Or check the scan report
# Open: REFACTORING_SCAN_REPORT.md
# Look for "data-provider" references
```

### Check Specific File Issues
```bash
# Run scanner
python refactor_scanner.py

# Open report
# REFACTORING_SCAN_REPORT.md shows file:line for each issue
```

---

## 🎯 Expected Progress

### After Fixing All 6 Files
```
Before:
- Files using data provider: 6
- Critical issues: 15
- Score: 0/100

After:
- Files using data provider: 0
- Critical issues: 0
- Score: 90+/100
- Production Ready: ✅
```

---

## 🚨 Important Notes

### False Positives
The scanner found many "critical" issues, but most are false positives:
- ✅ Action files already have proper RLS
- ✅ Query files already use `getUserSchoolId()`
- ✅ Setup scripts are dev-only (ignore them)

### Real Issues
Only **6 files** actually need fixing (data provider usages)

### Available Query/Action Functions
All proper replacements already exist:
- `src/lib/queries/students.ts` - `getStudents()`, `getStudentById()`
- `src/lib/queries/exits.ts` - `getExitRequests()`
- `src/lib/queries/behavior.ts` - `getBehaviorIncidents()`
- `src/lib/actions/behavior.ts` - `createBehaviorIncident()`
- `src/lib/actions/exits.ts` - `approveExit()`, `rejectExit()`

---

## 📞 If You Get Stuck

### For Migration Patterns
→ Read **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** - Has detailed examples

### For Tool Usage
→ Read **[REFACTORING_TOOLS_GUIDE.md](./REFACTORING_TOOLS_GUIDE.md)**

### For Architecture Questions
→ Read **[ARCHITECTURE_GUIDE.md](./ARCHITECTURE_GUIDE.md)**

### For Specific Issues
→ Check **[REFACTORING_SCAN_REPORT.md](./REFACTORING_SCAN_REPORT.md)**

---

## 🎓 Key Concepts to Understand

### Server Components vs Client Components
- **Server Components:** Fetch data, no 'use client', can be async
- **Client Components:** Interactive, have 'use client', use hooks

### RLS (Row Level Security)
- Every query must filter by `school_id`
- Use `getUserSchoolId()` helper function
- Prevents data leakage between schools

### Data Provider Issue
- Uses client-side Supabase (security risk)
- Missing RLS filters
- Deprecated - must migrate to queries/actions

---

## 🔄 Workflow

### For Each File
1. **Read** the file to understand current implementation
2. **Check** MIGRATION_GUIDE.md for the pattern
3. **Create** new client component if needed
4. **Update** page to Server Component
5. **Test** with `npm run typecheck` and `npm run dev`
6. **Verify** with `python refactor_scanner.py --json`
7. **Commit** the change

### After All Files
1. **Delete** `src/lib/data-provider/index.ts`
2. **Run** final scan: `python refactor_scanner.py --json`
3. **Verify** score >= 90/100
4. **Test** manually: `npm run dev`
5. **Celebrate** 🎉

---

## 📊 Progress Tracking

| File | Status | Time | Notes |
|------|--------|------|-------|
| behavior/wizard/page.tsx | ⏳ | 5 min | Just import change |
| students/page.tsx | ⏳ | 20 min | Server + Client split |
| exits/page.tsx | ⏳ | 20 min | Server + Client split |
| behavior/page.tsx | ⏳ | 20 min | Server + Client split |
| student-profile-modal.tsx | ⏳ | 15 min | Pass as prop |
| step-1-student.tsx | ⏳ | 15 min | Pass as prop |

**Total:** ~95 minutes

---

## 🎯 Your First Action

```bash
# 1. Check current status
python refactor_status.py

# 2. Read the execution plan
# Open: PHASE_2_EXECUTION_PLAN.md

# 3. Start with easiest file
# Open: src/app/dashboard/behavior/wizard/page.tsx
# Change: import { createBehaviorIncident } from '@/lib/data-provider';
# To:     import { createBehaviorIncident } from '@/lib/actions/behavior';

# 4. Verify
npm run typecheck
python refactor_scanner.py --json
python refactor_status.py

# 5. Continue with next file!
```

---

## 🎉 Final Goal

**Production-Ready Codebase:**
- ✅ Score: 90+/100
- ✅ 0 critical issues
- ✅ Proper RLS on all queries
- ✅ No deprecated code
- ✅ Following Next.js 15 best practices
- ✅ Ready to deploy 🚀

---

**Good luck! You've got comprehensive documentation and tools to help you succeed!**

**Estimated completion time:** 1.5-2 hours  
**Difficulty:** Medium  
**Impact:** High (production readiness)

---

**Last Updated:** 2026-04-16  
**Phase:** 2 of 3  
**Progress:** ~30% → Target: 90%
