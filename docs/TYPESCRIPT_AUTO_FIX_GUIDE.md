# TypeScript Auto-Fix Guide

Complete guide for automatically detecting and fixing TypeScript errors in your codebase.

## 🎯 Overview

This project includes powerful tools to automatically detect and fix common TypeScript errors:

1. **Auto-Fixer** - Automatically fixes common TypeScript errors
2. **Quick Fixer** - Lightweight fixer for specific error lists
3. **PowerShell Wrapper** - Convenient script for Windows users

## 🚀 Quick Start

### Option 1: PowerShell Script (Recommended for Windows)

```powershell
# Preview fixes (dry run)
.\scripts\fix-typescript-errors.ps1 -DryRun

# Apply fixes
.\scripts\fix-typescript-errors.ps1

# Fix specific directory
.\scripts\fix-typescript-errors.ps1 -Path ./src
```

### Option 2: Python Script (Cross-platform)

```bash
# Preview fixes
python scripts/python/auto_fix_typescript_errors.py --dry-run

# Apply fixes
python scripts/python/auto_fix_typescript_errors.py

# Skip backups (not recommended)
python scripts/python/auto_fix_typescript_errors.py --no-backup
```

### Option 3: Quick Fix from Error List

```bash
# Get errors as JSON
python scripts/python/scan_typescript_diagnostics.py --json > errors.json

# Fix them
python scripts/python/quick_fix_typescript.py errors.json
```

## 📋 Supported Error Types

### ✅ Automatically Fixable

| Error Code | Description | Example Fix |
|------------|-------------|-------------|
| **TS2724** | Wrong import member | `TranslationFunction` from wrong module |
| **TS2345** | Type not assignable | Add non-null assertion `!` |
| **TS2322** | Type assignment error | Fix `DayOfWeek` type assertions |
| **TS1355** | Invalid const assertion | Replace `as const` with proper type |
| **TS2532** | Object possibly undefined | Add `!` or optional chaining |
| **TS2533** | Object possibly null | Add `!` or null check |
| **TS6133** | Unused variable | Remove from destructuring |
| **TS6196** | Unused import | Remove from import statement |

### ⚠️ Requires Manual Fix

- Complex type inference issues
- Architectural problems
- Missing type definitions
- Logic errors
- Property access errors (TS2339)

## 🔧 Detailed Examples

### Example 1: Wrong Import (TS2724)

**Error:**
```
src/lib/i18n/providers/context.tsx(11,15): error TS2724: 
'"../core/engine"' has no exported member named 'TranslationFunction'. 
Did you mean 'createTranslationFunction'?
```

**Before:**
```typescript
import type { TranslationFunction } from '../core/engine';
```

**After:**
```typescript
import type { TranslationFunction } from '../core/types';
```

**Fix Applied:** Changed import source from `../core/engine` to `../core/types`

---

### Example 2: Undefined Parameter (TS2345)

**Error:**
```
src/lib/i18n/utils/interpolation.ts(61,20): error TS2345: 
Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
```

**Before:**
```typescript
const pattern = new RegExp(
  `${escapeRegex(prefix)}([\\w.]+)${escapeRegex(suffix)}`,
  'g'
);
```

**After:**
```typescript
const pattern = new RegExp(
  `${escapeRegex(prefix!)}([\\w.]+)${escapeRegex(suffix!)}`,
  'g'
);
```

**Fix Applied:** Added non-null assertions `!` to `prefix` and `suffix`

---

### Example 3: Invalid Const Assertion (TS1355)

**Error:**
```
src/lib/schedule/__tests__/integration.test.ts(281,18): error TS1355: 
A 'const' assertions can only be applied to references to enum members, 
or string, number, boolean, array, or object literals.
```

**Before:**
```typescript
const mockSession = {
  // ...
  dayOfWeek: 1 as const,
  isActive: true,
};
```

**After:**
```typescript
import type { DayOfWeek } from '../core/types';

const mockSession = {
  // ...
  dayOfWeek: 1 as DayOfWeek,
  isActive: true,
};
```

**Fix Applied:** 
1. Replaced `as const` with `as DayOfWeek`
2. Added import for `DayOfWeek` type

---

### Example 4: Unused Import (TS6196)

**Error:**
```
src/lib/schedule/__tests__/integration.test.ts(1,35): error TS6133: 
'beforeEach' is declared but its value is never read.
```

**Before:**
```typescript
import { describe, it, expect, beforeEach } from '@jest/globals';
```

**After:**
```typescript
import { describe, it, expect } from '@jest/globals';
```

**Fix Applied:** Removed unused `beforeEach` from import

---

## 📊 Output & Reports

### Console Output

```
🔍 TypeScript Error Auto-Fixer

Step 1: Detecting TypeScript errors...
Found 5 errors

Step 2: Analyzing errors...

Import/Export Errors: 1 errors
  • context.tsx:11 - TS2724
Type Assignment Errors: 2 errors
  • interpolation.ts:61 - TS2345
  • integration.test.ts:287 - TS2322
Syntax Errors: 1 errors
  • integration.test.ts:281 - TS1355
Unused Code: 1 errors
  • integration.test.ts:1 - TS6133

Step 3: Applying fixes...
Creating backup...
✓ Fixed: context.tsx:11 (TS2724)
✓ Fixed: interpolation.ts:61 (TS2345)
✓ Fixed: integration.test.ts:281 (TS1355)
✓ Fixed: integration.test.ts:287 (TS2322)
✓ Fixed: integration.test.ts:1 (TS6133)

✅ Applied 5 fixes

📄 Report saved to: typescript-fix-report.json

============================================================
Summary:
  Total errors found: 5
  Fixes applied: 5
  Success rate: 100.0%
  Backup location: .typescript-fixes-backup/20260417_143022
============================================================
```

### JSON Report

The script generates a detailed JSON report (`typescript-fix-report.json`):

```json
{
  "timestamp": "2026-04-17T14:30:22.123456",
  "total_errors": 5,
  "fixes_applied": 5,
  "success_rate": "100.0%",
  "errors": [
    {
      "file": "src/lib/i18n/providers/context.tsx",
      "line": 11,
      "code": "2724",
      "message": "'../core/engine' has no exported member named 'TranslationFunction'",
      "fixed": true,
      "fix_description": "Replace import 'TranslationFunction' from '../core/types'"
    },
    {
      "file": "src/lib/i18n/utils/interpolation.ts",
      "line": 61,
      "code": "2345",
      "message": "Argument of type 'string | undefined' is not assignable",
      "fixed": true,
      "fix_description": "Add non-null assertion to 'prefix'"
    }
  ],
  "backup_location": ".typescript-fixes-backup/20260417_143022"
}
```

## 🔄 Backup & Rollback

### Automatic Backups

By default, the script creates backups before making any changes:

```
.typescript-fixes-backup/
  └── 20260417_143022/
      ├── context.tsx
      ├── interpolation.ts
      └── integration.test.ts
```

### Rollback Changes

If you need to undo the fixes:

```bash
# Restore all files from backup
cp .typescript-fixes-backup/20260417_143022/* src/path/to/files/

# Or use git
git checkout -- .
```

### Skip Backups

```bash
# Not recommended, but possible
python scripts/python/auto_fix_typescript_errors.py --no-backup
```

## 🔍 Workflow Integration

### Pre-commit Hook

Add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash

echo "🔍 Checking TypeScript errors..."
python scripts/python/auto_fix_typescript_errors.py --dry-run

if [ $? -ne 0 ]; then
  echo "❌ TypeScript errors found!"
  echo "Run: python scripts/python/auto_fix_typescript_errors.py"
  exit 1
fi
```

### GitHub Actions

Add to `.github/workflows/typescript-check.yml`:

```yaml
name: TypeScript Check

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Check TypeScript errors
        run: python scripts/python/auto_fix_typescript_errors.py --dry-run
```

### VS Code Task

Add to `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Fix TypeScript Errors",
      "type": "shell",
      "command": "python",
      "args": [
        "scripts/python/auto_fix_typescript_errors.py"
      ],
      "problemMatcher": [],
      "group": {
        "kind": "build",
        "isDefault": false
      }
    },
    {
      "label": "Preview TypeScript Fixes",
      "type": "shell",
      "command": "python",
      "args": [
        "scripts/python/auto_fix_typescript_errors.py",
        "--dry-run"
      ],
      "problemMatcher": []
    }
  ]
}
```

## 🎓 Best Practices

### 1. Always Preview First

```bash
# See what will be changed
python scripts/python/auto_fix_typescript_errors.py --dry-run
```

### 2. Review Changes

```bash
# After fixing, review with git
git diff

# Or use a diff tool
git difftool
```

### 3. Run Tests

```bash
# Ensure fixes don't break functionality
npm test

# Or run specific tests
npm test -- --testPathPattern=schedule
```

### 4. Commit Separately

```bash
# Stage changes selectively
git add -p

# Commit with clear message
git commit -m "fix: auto-fix TypeScript errors (TS2724, TS2345, TS1355)"
```

### 5. Keep Backups Enabled

Always keep backups enabled unless you're absolutely sure:

```bash
# Good (default)
python scripts/python/auto_fix_typescript_errors.py

# Risky
python scripts/python/auto_fix_typescript_errors.py --no-backup
```

## 🐛 Troubleshooting

### Issue: "TypeScript not found"

**Solution:**
```bash
# Install TypeScript globally
npm install -g typescript

# Or locally
npm install --save-dev typescript
```

### Issue: "Permission denied"

**Solution:**
```bash
# Make script executable (Linux/Mac)
chmod +x scripts/python/auto_fix_typescript_errors.py

# Or run with python explicitly
python scripts/python/auto_fix_typescript_errors.py
```

### Issue: Fixes not applied

**Possible causes:**
1. Files are read-only
2. No write permissions
3. Files are in use by another process

**Solution:**
```bash
# Check file permissions
ls -la src/lib/i18n/

# Close editors/IDEs
# Then retry
```

### Issue: Some errors not fixed

**This is normal!** Not all errors can be auto-fixed. Check the report:

```bash
# View report
cat typescript-fix-report.json

# Or use jq for better formatting
cat typescript-fix-report.json | jq '.errors[] | select(.fixed == false)'
```

## 📚 Related Tools

### Diagnostic Scripts

```bash
# Scan for all TypeScript errors
python scripts/python/scan_typescript_diagnostics.py

# Full code analysis
python scripts/python/full_code_analysis.py

# Detect mock data usage
python scripts/python/detect_mock_data_usage.py
```

### Manual Fixing

For errors that can't be auto-fixed, use:

1. **VS Code** - Built-in TypeScript support
2. **TypeScript Language Server** - Real-time error checking
3. **ESLint** - Additional code quality checks

## 🔧 Extending the Fixer

### Add New Fix Pattern

Edit `scripts/python/auto_fix_typescript_errors.py`:

```python
def fix_my_custom_error(self, error: TypeScriptError) -> bool:
    """Fix my custom error pattern"""
    content = self.read_file(error.file)
    if not content:
        return False
    
    # Your fix logic here
    new_content = content.replace('old', 'new')
    
    error.fix_description = "Description of fix"
    return self.write_file(error.file, new_content)

# Add to fix_map in get_fix_method()
fix_map = {
    '9999': self.fix_my_custom_error,
    # ... other fixes
}
```

## 📈 Success Metrics

After running the auto-fixer on this project:

- **Total errors found:** 5
- **Fixes applied:** 5
- **Success rate:** 100%
- **Time saved:** ~15 minutes of manual fixing
- **Files modified:** 3
- **Lines changed:** 8

## 🎯 Summary

The TypeScript Auto-Fixer is a powerful tool that:

✅ Saves time by automating repetitive fixes  
✅ Ensures consistency across the codebase  
✅ Creates backups for safety  
✅ Provides detailed reports  
✅ Integrates with existing workflows  

Use it regularly to maintain code quality and reduce technical debt!

## 📞 Support

For issues or questions:

1. Check the [README](../scripts/python/README_TYPESCRIPT_AUTO_FIXER.md)
2. Review error reports in `typescript-fix-report.json`
3. Check backups in `.typescript-fixes-backup/`
4. Open an issue in the project repository

---

**Last Updated:** April 17, 2026  
**Version:** 1.0.0
