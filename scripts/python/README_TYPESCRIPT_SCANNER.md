# TypeScript Error Scanner

Python scripts to scan TypeScript files for common errors, particularly "File is not a module" errors.

## Scripts

### 1. `find_module_errors.py` (Recommended)
Focused scanner that specifically finds:
- **TS2306**: "File is not a module" errors (files imported but have no exports)
- **TS2307**: "Cannot find module" errors (missing files)

### 2. `scan_typescript_errors.py` (Comprehensive)
More comprehensive scanner that checks for:
- Import errors
- Export errors
- Syntax errors
- Module resolution issues

## Installation

No external dependencies required! Uses only Python standard library.

Requirements:
- Python 3.6 or higher

## Usage

### Quick Scan (Recommended)

```bash
# Scan current directory
python scripts/python/find_module_errors.py

# Scan specific directory
python scripts/python/find_module_errors.py --root ./src

# Save results to file
python scripts/python/find_module_errors.py --output errors.json

# Verbose output with details
python scripts/python/find_module_errors.py --verbose
```

### Comprehensive Scan

```bash
# Scan with JSON output
python scripts/python/scan_typescript_errors.py

# Scan with human-readable output
python scripts/python/scan_typescript_errors.py --format text

# Scan specific directory
python scripts/python/scan_typescript_errors.py --root ./src

# Save to file
python scripts/python/scan_typescript_errors.py --output errors.json
```

## Output Format

Both scripts output errors in VS Code diagnostic format:

```json
[
  {
    "resource": "/path/to/file.ts",
    "owner": "typescript",
    "code": "2306",
    "severity": 8,
    "message": "File './types' is not a module.",
    "source": "ts",
    "startLineNumber": 25,
    "startColumn": 31,
    "endLineNumber": 25,
    "endColumn": 40,
    "origin": "pythonScanner"
  }
]
```

### Severity Levels
- `8` = Error
- `4` = Warning
- `2` = Info
- `1` = Hint

### Common Error Codes
- `2306` - File is not a module (no exports)
- `2307` - Cannot find module (file not found)
- `1005` - Syntax error (missing bracket, etc.)

## Examples

### Example 1: Find all "not a module" errors
```bash
python scripts/python/find_module_errors.py --verbose
```

Output:
```
Found 2 module errors
================================================================================

File: src/lib/supabase/client.ts
Line: 25
Error: File './types' is not a module.
Imported file: src/lib/supabase/types.ts
Statement: import type { Database } from './types'

File: src/lib/supabase/service.ts
Line: 16
Error: File './types' is not a module.
Imported file: src/lib/supabase/types.ts
Statement: import type { Database } from './types'
```

### Example 2: Fix the errors

The script identifies that `src/lib/supabase/types.ts` has no exports. To fix:

1. Add exports to the file:
```typescript
// types.ts
export type Database = {
  // ... your types
}
```

2. Or if it's a type-only file, ensure it has proper exports:
```typescript
// types.ts
export interface Database {
  // ... your types
}
```

### Example 3: Scan only src directory
```bash
python scripts/python/find_module_errors.py --root ./src --output src-errors.json
```

## How It Works

### find_module_errors.py
1. Scans all `.ts`, `.tsx`, `.js`, `.jsx` files
2. Finds all `import` statements
3. Resolves relative imports to actual files
4. Checks if imported files have `export` statements
5. Reports files that are imported but have no exports

### scan_typescript_errors.py
1. Scans all TypeScript files in the project
2. Checks imports for missing or invalid modules
3. Checks if files have exports when imported
4. Checks for basic syntax errors
5. Reports all found issues

## Excluded Directories

Both scripts automatically exclude:
- `node_modules`
- `.next`
- `dist`
- `build`
- `.git`
- `.vscode`

## Troubleshooting

### "No errors found" but TypeScript shows errors

The Python scanner is a heuristic tool and may not catch all errors that TypeScript's compiler finds. For definitive results, use:

```bash
npx tsc --noEmit
```

### False positives

Some files may be flagged as "not a module" but are intentionally side-effect only files (e.g., polyfills, global augmentations). These can be ignored.

### Performance

For large projects (>1000 files), the scan may take a few seconds. Use `--root` to limit the scan to specific directories.

## Integration with CI/CD

```bash
# Exit with error code if issues found
python scripts/python/find_module_errors.py --root ./src
if [ $? -ne 0 ]; then
  echo "TypeScript module errors found!"
  exit 1
fi
```

## Comparison with TypeScript Compiler

| Feature | Python Scanner | TypeScript Compiler |
|---------|---------------|---------------------|
| Speed | Fast | Slower |
| Accuracy | Good (heuristic) | Perfect |
| Dependencies | None | Node.js + TypeScript |
| Type checking | No | Yes |
| Module resolution | Basic | Complete |
| Use case | Quick scan | Full validation |

## Tips

1. **Run before committing**: Add to pre-commit hooks
2. **Focus on specific errors**: Use `find_module_errors.py` for module issues
3. **Combine with TSC**: Use Python for quick checks, TSC for full validation
4. **Check CI/CD**: Integrate into your build pipeline

## License

MIT
