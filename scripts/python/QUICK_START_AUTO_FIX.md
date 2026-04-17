# Quick Start: TypeScript Auto-Fix

## 🚀 One-Line Commands

### Preview Fixes (Safe)
```bash
python scripts/python/auto_fix_typescript_errors.py --dry-run
```

### Apply Fixes
```bash
python scripts/python/auto_fix_typescript_errors.py
```

### Windows PowerShell
```powershell
.\scripts\fix-typescript-errors.ps1
```

## 📋 What Gets Fixed

✅ Wrong imports (TS2724)  
✅ Type mismatches (TS2345, TS2322)  
✅ Invalid const assertions (TS1355)  
✅ Undefined/null checks (TS2532, TS2533)  
✅ Unused imports/variables (TS6133, TS6196)  

## 🔄 Workflow

```bash
# 1. Preview
python scripts/python/auto_fix_typescript_errors.py --dry-run

# 2. Fix
python scripts/python/auto_fix_typescript_errors.py

# 3. Review
git diff

# 4. Test
npm test

# 5. Commit
git commit -am "fix: auto-fix TypeScript errors"
```

## 📊 Output

```
🔍 TypeScript Error Auto-Fixer

Step 1: Detecting TypeScript errors...
Found 5 errors

Step 2: Analyzing errors...
Import/Export Errors: 1 errors
Type Assignment Errors: 2 errors
Syntax Errors: 1 errors
Unused Code: 1 errors

Step 3: Applying fixes...
✓ Fixed: context.tsx:11 (TS2724)
✓ Fixed: interpolation.ts:61 (TS2345)
✓ Fixed: integration.test.ts:281 (TS1355)
✓ Fixed: integration.test.ts:287 (TS2322)
✓ Fixed: integration.test.ts:1 (TS6133)

✅ Applied 5 fixes

Summary:
  Total errors found: 5
  Fixes applied: 5
  Success rate: 100.0%
  Backup location: .typescript-fixes-backup/20260417_143022
```

## 🔙 Rollback

```bash
# Restore from backup
cp .typescript-fixes-backup/TIMESTAMP/* src/path/

# Or use git
git checkout -- .
```

## 📚 Full Documentation

See [TYPESCRIPT_AUTO_FIX_GUIDE.md](../../docs/TYPESCRIPT_AUTO_FIX_GUIDE.md) for complete guide.
