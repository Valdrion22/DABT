# TypeScript Issue Auto-Fixer

Automatically detects and fixes common TypeScript issues in your codebase.

## Features

### 1. **useLanguage Hook Fixes**
Fixes calls to `t()` function that are missing the second argument.

**Before:**
```typescript
t('teachers.loadingTeachers')
```

**After:**
```typescript
t('teachers.loadingTeachers', 'teachers.loadingTeachers')
```

### 2. **'never' Type Issues**
Fixes TypeScript inferring `never` type for Supabase query results.

**Before:**
```typescript
const { data: teachersData } = await supabase.from('users').select('*');
teachersData.map(t => t.id) // Error: Property 'id' does not exist on type 'never'
```

**After:**
```typescript
const { data: teachersData } = await supabase.from('users').select('*');
(teachersData as any[]).map((t: any) => t.id) // Fixed with type assertion
```

### 3. **Component Prop Type Issues**
Adds missing props to component interfaces.

**Before:**
```typescript
interface SkeletonProps {
  className?: string;
}
// Error: Property 'style' does not exist
```

**After:**
```typescript
interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}
```

### 4. **Supabase Insert/Update Type Issues**
Fixes type errors in Supabase insert and update operations.

**Before:**
```typescript
await supabase.from('notifications').insert({
  user_id: 1,
  title: 'Test'
}) // Type error

const supabase = createClient();
await supabase
  .from('schedule_templates')
  .update({ is_active: false }) // Error: Argument of type '{ is_active: boolean; }' is not assignable to parameter of type 'never'
```

**After:**
```typescript
await supabase.from('notifications').insert({
  user_id: 1,
  title: 'Test'
} as any)

const supabase = createClient();
await (supabase as any)
  .from('schedule_templates')
  .update({ is_active: false })
```

## Usage

### Fix All Files
```bash
python scripts/python/fix_typescript_issues.py --fix
```

### Fix Specific File
```bash
python scripts/python/fix_typescript_issues.py --fix --file src/components/principal/tabs/teachers-tab.tsx
```

### Dry Run (Detect Only)
```bash
python scripts/python/fix_typescript_issues.py
```

### Custom Workspace
```bash
python scripts/python/fix_typescript_issues.py --fix --workspace /path/to/project
```

## Output

The script provides a detailed report:

```
🚀 Scanning workspace for TypeScript issues...

Found 245 TypeScript files

📝 Processing src/components/principal/tabs/teachers-tab.tsx...
🔧 Fixing useLanguage t() calls in src/components/principal/tabs/teachers-tab.tsx...
   ✅ Fixed 25 t() calls
🔧 Fixing 'never' type issues in src/components/principal/tabs/teachers-tab.tsx...
   ✅ Fixed 8 'never' type issues
🔧 Fixing Supabase insert types in src/components/principal/tabs/teachers-tab.tsx...
   ✅ Fixed 1 Supabase insert type issues
✅ Total fixes applied: 34

============================================================
📊 FIX SUMMARY REPORT
============================================================

Files scanned: 245
Files with fixes: 12
Total fixes applied: 87

Fixes by type:
  • useLanguage t() calls: 45
  • 'never' type issues: 28
  • Skeleton style props: 1
  • Supabase insert types: 13

Files with most fixes:
  • src/components/principal/tabs/teachers-tab.tsx: 34 fixes
  • src/components/loading/skeletons.tsx: 1 fixes
  • src/app/dashboard/behavior/page.tsx: 12 fixes

============================================================

✨ Done!
```

## Common Issues Fixed

### Issue 1: Missing Translation Arguments
**Error Code:** TS2554
**Message:** Expected 2 arguments, but got 1.

The `useLanguage` hook's `t()` function requires both Arabic and English translations.

### Issue 2: Never Type Inference
**Error Code:** TS2339
**Message:** Property 'X' does not exist on type 'never'.

Supabase queries without proper type annotations can result in TypeScript inferring the `never` type.

### Issue 3: Missing Component Props
**Error Code:** TS2322
**Message:** Property 'X' does not exist on type 'IntrinsicAttributes & Props'.

Component interfaces missing props that are being used.

### Error 4: Supabase Insert/Update Type Mismatch
**Error Code:** TS2769, TS2345
**Message:** 
- No overload matches this call.
- Argument of type 'X' is not assignable to parameter of type 'never'.

Supabase insert and update operations require proper type assertions when TypeScript can't infer the table schema.

## Manual Fixes Required

Some issues require manual intervention:

1. **Translation Keys**: The script uses placeholder translations. Replace with actual translations from your translation files.

2. **Proper Types**: Replace `any` type assertions with proper TypeScript types from your database schema.

3. **Component Props**: Review added props to ensure they match your component's actual requirements.

## Integration with CI/CD

Add to your pre-commit hook:

```bash
#!/bin/bash
python scripts/python/fix_typescript_issues.py --fix
git add -A
```

Or add to package.json:

```json
{
  "scripts": {
    "fix:types": "python scripts/python/fix_typescript_issues.py --fix",
    "check:types": "python scripts/python/fix_typescript_issues.py"
  }
}
```

## Requirements

- Python 3.7+
- Node.js and npm (for running tsc)
- TypeScript installed in your project

## Limitations

- Does not fix all TypeScript errors (only common patterns)
- May require manual review of fixes
- Uses `any` type assertions (should be replaced with proper types)
- Translation keys need manual replacement with actual translations

## Best Practices

1. **Review Changes**: Always review the changes before committing
2. **Run Tests**: Run your test suite after applying fixes
3. **Type Safety**: Replace `any` assertions with proper types
4. **Translations**: Update placeholder translations with real ones
5. **Backup**: Commit your changes before running the fixer

## Troubleshooting

### Script doesn't find issues
- Ensure TypeScript is installed: `npm install -D typescript`
- Check tsconfig.json exists
- Verify file paths are correct

### Fixes don't work
- Clear TypeScript cache: Delete `.next` and `node_modules/.cache`
- Restart your IDE/editor
- Run `npx tsc --noEmit` to verify

### Too many changes
- Use `--file` flag to fix one file at a time
- Review the report to understand what's being changed
- Start with files that have the most errors

## Contributing

To add new fix patterns:

1. Add detection logic to `detect_issues()`
2. Add fix logic as a new method (e.g., `fix_new_pattern()`)
3. Call the method in `fix_file()`
4. Update the report generation

## License

MIT
