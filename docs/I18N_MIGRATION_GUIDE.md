# I18N Migration Guide

This guide explains how to migrate from inline language ternaries to the centralized translation catalog.

## Problem

The codebase currently has:
- ✅ Only 84 files (21.4%) using the translation catalog properly
- ❌ 308 files (78.6%) with inline ternaries like `language === 'ar' ? 'نص' : 'Text'`
- 🔴 1 file with mojibake (broken Arabic encoding)
- 🟠 67 files with Arabic-only content (no English)
- 🟡 ~20 files with English-only content (no Arabic)
- 🟡 91 files using inline language ternaries
- 🟠 2 duplicate language stores causing confusion

## Solution

We've created automated scripts to:
1. **Analyze** all files and extract inline ternaries
2. **Update** the translation catalog with missing translations
3. **Migrate** files to use the catalog instead of inline ternaries
4. **Report** on the changes made

## Migration Steps

### Step 1: Analyze the Codebase

First, run the analysis script to see what needs to be migrated:

```bash
node scripts/extract-and-migrate-i18n.js
```

This will:
- Scan all TypeScript/TSX files
- Find inline language ternaries
- Generate a report: `i18n-migration-report.md`
- Show statistics about what needs to be fixed

**Output:**
```
📊 Results:
   Files with ternaries: 111
   Total ternaries: 1833
   Unique translations: 1186
```

### Step 2: Update the Translation Catalog

Run the catalog update script to add all missing translations:

```bash
node scripts/update-translations-catalog.js
```

This will:
- Extract all unique translations from inline ternaries
- Organize them by section (dashboard, teacher, principal, etc.)
- Add them to `src/lib/i18n/translations.ts`
- Create a backup: `translations.ts.backup`

**What it does:**
- Automatically determines the best section for each translation
- Generates safe keys from English text
- Adds both Arabic and English translations
- Preserves existing translations

### Step 3: Test the Migration (Dry Run)

Before making changes, test what will happen:

```bash
node scripts/apply-i18n-migration.js --dry-run
```

This will:
- Show which files would be modified
- Display how many ternaries would be replaced
- Not actually change any files

### Step 4: Apply the Migration

When you're ready, apply the changes:

```bash
node scripts/apply-i18n-migration.js
```

This will:
- Replace inline ternaries with `t.section.key` references
- Add `import { useTranslation } from '@/lib/i18n'` where needed
- Add `const { t } = useTranslation()` to components
- Modify files in place

**Example transformation:**

**Before:**
```tsx
<h1>{language === 'ar' ? 'مرحبا' : 'Welcome'}</h1>
```

**After:**
```tsx
import { useTranslation } from '@/lib/i18n';

export function Component() {
  const { t } = useTranslation();
  
  return <h1>{t.common.welcome}</h1>;
}
```

### Step 5: Review and Test

1. **Review the changes:**
   ```bash
   git diff
   ```

2. **Check for errors:**
   ```bash
   npm run lint
   ```

3. **Test the application:**
   ```bash
   npm run dev
   ```

4. **Test both languages:**
   - Switch between Arabic and English
   - Check that all text displays correctly
   - Verify RTL/LTR layout works

5. **Commit the changes:**
   ```bash
   git add .
   git commit -m "feat: migrate to centralized i18n catalog"
   ```

## Special Cases

The migration scripts handle several special cases:

### 1. Locale Codes
Skips locale-specific codes:
```tsx
// NOT migrated (kept as-is)
language === 'ar' ? 'ar-SA' : 'en-US'
```

### 2. RTL/LTR
Skips directional indicators:
```tsx
// NOT migrated (kept as-is)
language === 'ar' ? 'rtl' : 'ltr'
```

### 3. Template Literals
Handles simple template literals:
```tsx
// Before
language === 'ar' ? `الصف ${grade}` : `Grade ${grade}`

// After
t.common.grade // with interpolation
```

### 4. Complex Expressions
Skips very complex template literals (manual migration needed):
```tsx
// Skipped - needs manual migration
language === 'ar' ? `${a} ${b} ${c} ${d}` : `${a} ${b} ${c} ${d}`
```

## Translation Catalog Structure

The translations are organized by section:

```typescript
export const translations = {
  ar: {
    common: { /* Common UI elements */ },
    nav: { /* Navigation */ },
    dashboard: { /* Dashboard */ },
    teacher: { /* Teacher features */ },
    principal: { /* Principal features */ },
    attendance: { /* Attendance */ },
    behavior: { /* Behavior tracking */ },
    exits: { /* Exit management */ },
    wizard: { /* Wizards and forms */ },
    absences: { /* Absence management */ },
    // ... more sections
  },
  en: {
    // Same structure as Arabic
  }
};
```

## Usage After Migration

### In Components

```tsx
import { useTranslation } from '@/lib/i18n';

export function MyComponent() {
  const { t, isRTL } = useTranslation();
  
  return (
    <div>
      <h1>{t.dashboard.title}</h1>
      <p>{t.common.loading}</p>
      {isRTL && <span>RTL-specific content</span>}
    </div>
  );
}
```

### In Server Components

```tsx
import { getTranslation } from '@/lib/i18n';

export function ServerComponent({ locale }: { locale: 'ar' | 'en' }) {
  const t = getTranslation(locale);
  
  return <h1>{t.dashboard.title}</h1>;
}
```

## Benefits

After migration, you'll have:

✅ **Centralized translations** - All text in one place
✅ **Type safety** - TypeScript autocomplete for translation keys
✅ **Easier maintenance** - Update translations without touching components
✅ **Better organization** - Translations grouped by feature
✅ **No duplication** - Single source of truth for all text
✅ **Easier testing** - Mock translations for tests
✅ **Better collaboration** - Translators can work independently

## Troubleshooting

### Issue: Import not added

**Solution:** Manually add the import:
```tsx
import { useTranslation } from '@/lib/i18n';
```

### Issue: Hook not called

**Solution:** Add the hook at the top of your component:
```tsx
const { t } = useTranslation();
```

### Issue: Translation key not found

**Solution:** Check if the translation was added to `translations.ts`. If not, add it manually:
```typescript
common: {
  myKey: 'My translation',
}
```

### Issue: Complex template literal not migrated

**Solution:** Manually migrate complex cases:
```tsx
// Before
language === 'ar' ? `${a} و ${b} و ${c}` : `${a} and ${b} and ${c}`

// After - use string interpolation
`${a} ${t.common.and} ${b} ${t.common.and} ${c}`
```

## Rollback

If something goes wrong:

1. **Restore translations backup:**
   ```bash
   cp src/lib/i18n/translations.ts.backup src/lib/i18n/translations.ts
   ```

2. **Revert file changes:**
   ```bash
   git checkout .
   ```

3. **Or revert specific files:**
   ```bash
   git checkout -- path/to/file.tsx
   ```

## Next Steps

After successful migration:

1. ✅ Remove the backup file
2. ✅ Update documentation
3. ✅ Train team on new pattern
4. ✅ Add linting rules to prevent inline ternaries
5. ✅ Set up translation workflow for new features

## Scripts Reference

| Script | Purpose |
|--------|---------|
| `extract-and-migrate-i18n.js` | Analyze codebase and generate report |
| `update-translations-catalog.js` | Add missing translations to catalog |
| `apply-i18n-migration.js` | Replace inline ternaries with catalog |
| `apply-i18n-migration.js --dry-run` | Test migration without changes |

## Support

If you encounter issues:
1. Check the generated report: `i18n-migration-report.md`
2. Review the backup: `translations.ts.backup`
3. Check git diff to see what changed
4. Manually fix edge cases

---

**Last Updated:** 2026-05-05
**Migration Status:** Ready to execute
