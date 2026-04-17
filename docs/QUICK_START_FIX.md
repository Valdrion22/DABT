# Quick Start: Fix All Errors

## Current Errors
- ❌ `invalid input syntax for type uuid: "1"`
- ❌ `infinite recursion detected in policy for relation "teachers"`
- ❌ `invalid input value for enum user_role: "vice_principal"`
- ❌ `operator does not exist: uuid = integer`

## Fix in 5 Steps

### Step 1: Check Your Database Type

**In Supabase SQL Editor, run:**
```sql
-- Copy and paste from: scripts/sql/00-PRE-MIGRATION-CHECK.sql
```

**Read the output:**
- Says "READY FOR RLS FIX" → Go to Step 2A
- Says "MIGRATION NEEDED" → Go to Step 2B

---

### Step 2A: UUID Database (Recommended)

**Run this SQL script:**
```sql
-- Copy and paste from: scripts/sql/07-rls-policies-FIXED-V2.sql
```

**TypeScript is already correct** ✅
- No changes needed
- Types use `string` for UUID

**Go to Step 3**

---

### Step 2B: INTEGER Database (Legacy)

**Run this SQL script:**
```sql
-- Copy and paste from: scripts/sql/07-rls-policies-FIXED-V2-INTEGER.sql
```

**Update TypeScript types:**

1. In `src/lib/types/user.ts`:
```typescript
// Change line 42 from:
schoolId: string | null;
// To:
schoolId: number | null;
```

2. In `src/hooks/use-supabase-auth.ts`:
```typescript
// Change line ~15 from:
schoolId: string;
// To:
schoolId: number;

// Change line ~60 from:
schoolId: claims?.school_id || appMetadata?.school_id,
// To:
schoolId: claims?.school_id || appMetadata?.school_id || 1,
```

3. In all API service files, change `school_id` parameters from `string` back to `number`

**Go to Step 3**

---

### Step 3: Clear Cache (Windows PowerShell)

```powershell
Remove-Item -Recurse -Force .next
```

---

### Step 4: Restart Dev Server

```powershell
npm run dev
```

---

### Step 5: Test Application

1. ✅ Login works
2. ✅ Dashboard loads
3. ✅ No errors in browser console
4. ✅ Live View tab works
5. ✅ Teachers tab works
6. ✅ Students tab works

---

## Expected Results

### Before Fix
```
❌ UUID parsing errors
❌ Infinite recursion errors
❌ Enum value errors
❌ Type mismatch errors
❌ Dashboard not loading
```

### After Fix
```
✅ No errors in console
✅ Dashboard loads successfully
✅ All tabs functional
✅ API calls working
✅ Fast performance
```

---

## Troubleshooting

### Error: "operator does not exist: uuid = integer"
**Problem:** You ran UUID script but database has INTEGER

**Solution:**
1. Run `scripts/sql/07-rls-policies-FIXED-V2-INTEGER.sql` instead
2. Update TypeScript types to use `number`
3. Clear cache and restart

### Error: "invalid input syntax for type uuid"
**Problem:** You ran INTEGER script but database has UUID

**Solution:**
1. Run `scripts/sql/07-rls-policies-FIXED-V2.sql` instead
2. Keep TypeScript types as `string`
3. Clear cache and restart

### Error: "syntax error at or near RAISE"
**Problem:** Old version of SQL script

**Solution:**
- Use the latest version from this fix
- `RAISE NOTICE` is now wrapped in `DO $$ ... END $$;`

### Dashboard still not loading
**Problem:** Cache not cleared or types mismatch

**Solution:**
```powershell
# Clear cache
Remove-Item -Recurse -Force .next

# Clear node_modules if needed
Remove-Item -Recurse -Force node_modules
npm install

# Restart
npm run dev
```

---

## Summary

| Database Type | SQL Script | TypeScript Types |
|--------------|------------|------------------|
| UUID (New) | `07-rls-policies-FIXED-V2.sql` | `schoolId: string` ✅ Already done |
| INTEGER (Legacy) | `07-rls-policies-FIXED-V2-INTEGER.sql` | `schoolId: number` ⚠️ Need to change back |

---

## Need More Help?

See detailed documentation:
- `docs/WHICH_SQL_SCRIPT_TO_RUN.md` - Decision guide
- `docs/UUID_AND_RLS_FIXES.md` - Complete technical details
- `docs/WINDOWS_COMMANDS.md` - PowerShell commands
- `docs/FINAL_FIX_SUMMARY.md` - Full summary

---

## Quick Commands Reference

```powershell
# Clear cache
Remove-Item -Recurse -Force .next

# Start dev server
npm run dev

# Check types
npx tsc --noEmit

# View diagnostics
# (Use VS Code Problems panel)
```

---

**Status:** Ready to fix! Choose your path based on Step 1 results.
