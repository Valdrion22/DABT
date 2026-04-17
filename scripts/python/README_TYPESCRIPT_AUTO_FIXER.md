# TypeScript Error Auto-Fixer

Automatically detect and fix common TypeScript errors in your codebase.

## Features

✅ **Automatic Error Detection**
- Scans entire codebase using TypeScript compiler
- Identifies error codes and locations
- Categorizes errors by type

✅ **Smart Auto-Fixing**
- Wrong imports (TS2724)
- Type mismatches (TS2345, TS2322)
- Invalid const assertions (TS1355)
- Null/undefined checks (TS2532, TS2533)
- Unused variables and imports (TS6133, TS6196)
- Property errors (TS2339)

✅ **Safety Features**
- Automatic backups before modifications
- Dry-run mode to preview changes
- Detailed fix reports
- Rollback capability

## Installation

No additional dependencies required! Uses built-in Python libraries.

## Usage

### Basic Usage

```bash
# Auto-fix all TypeScript errors
python scripts/python/auto_fix_typescript_errors.py
```

### Dry Run (Preview Only)

```bash
# See what would be fixed without making changes
python scripts/python/auto_fix_typescript_errors.py --dry-run
```

### Skip Backups

```bash
# Fix without creating backups (not recommended)
python scripts/python/auto_fix_typescript_errors.py --no-backup
```

### Custom Path

```bash
# Scan specific directory
python scripts/python/auto_fix_typescript_errors.py --path ./src
```

## Supported Error Fixes

### 1. Wrong Import Member (TS2724)

**Before:**
```typescript
import type { TranslationFunction } from '../core/engine';
```

**After:**
```typescript
import type { TranslationFunction } from '../core/types';
```

### 2. Type Mismatch (TS2345)

**Before:**
```typescript
escapeRegex(prefix)  // prefix might be undefined
```

**After:**
```typescript
escapeRegex(prefix!)  // Non-null assertion
```

### 3. Invalid Const Assertion (TS1355)

**Before:**
```typescript
dayOfWeek: dbSession.day_of_week as const
```

**After:**
```typescript
dayOfWeek: dbSession.day_of_week as DayOfWeek
```

### 4. Unused Variables (TS6133)

**Before:**
```typescript
import { describe, it, expect, beforeEach } from '@jest/globals';
// beforeEach never used
```

**After:**
```typescript
import { describe, it, expect } from '@jest/globals';
```

### 5. Unused Imports (TS6196)

**Before:**
```typescript
import type { ScheduleClass, ClassStatus } from '../core/types';
// ClassStatus never used
```

**After:**
```typescript
import type { ScheduleClass } from '../core/types';
```

## Output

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

A detailed report is saved to `typescript-fix-report.json`:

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
      "fix_description": "Replace import 'TranslationFunction' with 'TranslationFunction' from '../core/types'"
    }
  ],
  "backup_location": ".typescript-fixes-backup/20260417_143022"
}
```

## Backup & Rollback

### Backup Location

Backups are stored in `.typescript-fixes-backup/YYYYMMDD_HHMMSS/`

### Rollback Changes

```bash
# Restore from backup
cp .typescript-fixes-backup/20260417_143022/* src/path/to/files/
```

## Integration with CI/CD

### GitHub Actions

```yaml
- name: Auto-fix TypeScript Errors
  run: |
    python scripts/python/auto_fix_typescript_errors.py --dry-run
    if [ $? -ne 0 ]; then
      echo "TypeScript errors detected!"
      exit 1
    fi
```

### Pre-commit Hook

```bash
#!/bin/bash
# .git/hooks/pre-commit

python scripts/python/auto_fix_typescript_errors.py --dry-run
if [ $? -ne 0 ]; then
  echo "TypeScript errors found. Run auto-fixer to fix them."
  exit 1
fi
```

## Limitations

### Cannot Auto-Fix

Some errors require manual intervention:

- Complex type inference issues
- Architectural problems
- Missing type definitions
- Logic errors

For these cases, the script will report them but won't attempt automatic fixes.

## Advanced Usage

### Combine with Other Scripts

```bash
# 1. Fix TypeScript errors
python scripts/python/auto_fix_typescript_errors.py

# 2. Scan for remaining issues
python scripts/python/scan_typescript_diagnostics.py

# 3. Run full code analysis
python scripts/python/full_code_analysis.py
```

### Custom Fix Rules

You can extend the script by adding new fix methods:

```python
def fix_custom_error(self, error: TypeScriptError) -> bool:
    """Fix custom error pattern"""
    # Your fix logic here
    return True

# Add to fix_map in get_fix_method()
fix_map = {
    '9999': self.fix_custom_error,
    # ... other fixes
}
```

## Troubleshooting

### "TypeScript not found"

Install TypeScript:
```bash
npm install -g typescript
# or
npm install --save-dev typescript
```

### "Permission denied"

Make script executable:
```bash
chmod +x scripts/python/auto_fix_typescript_errors.py
```

### Fixes Not Applied

1. Check if files are read-only
2. Verify you have write permissions
3. Try with `--no-backup` flag
4. Check the error report for details

## Best Practices

1. **Always run dry-run first**
   ```bash
   python scripts/python/auto_fix_typescript_errors.py --dry-run
   ```

2. **Keep backups enabled** (default behavior)

3. **Review changes** after auto-fixing
   ```bash
   git diff
   ```

4. **Run tests** after fixes
   ```bash
   npm test
   ```

5. **Commit fixes separately**
   ```bash
   git add -p
   git commit -m "fix: auto-fix TypeScript errors"
   ```

## Related Scripts

- `scan_typescript_diagnostics.py` - Scan for TypeScript errors
- `scan_typescript_errors.py` - Detailed error analysis
- `full_code_analysis.py` - Complete codebase analysis

## Contributing

To add support for new error types:

1. Add error code to `get_error_category()`
2. Create fix method `fix_your_error()`
3. Add to `fix_map` in `get_fix_method()`
4. Test with sample error cases

## License

MIT License - See project root for details
