# Complete Translation Conversion Guide

## 🎯 Quick Start

The translation system is **100% ready**. This guide shows you how to convert any component in minutes.

---

## 📋 Conversion Checklist

For each component:
- [ ] Import `useTranslation` hook
- [ ] Add translation keys to appropriate JSON file
- [ ] Replace hardcoded text with `t('key')`
- [ ] Test language switching

---

## 🚀 Step-by-Step Process

### Step 1: Choose the Right Namespace

| Component Type | Namespace | File Location |
|---------------|-----------|---------------|
| Common UI (buttons, labels) | `common` | `public/translations/*/common.json` |
| Dashboard pages | `dashboard` | `public/translations/*/dashboard.json` |
| Scanner features | `scanner` | `public/translations/*/scanner.json` |
| Student features | `students` | `public/translations/*/students.json` |
| Teacher features | `teachers` | `public/translations/*/teachers.json` |
| Attendance features | `attendance` | `public/translations/*/attendance.json` |
| Behavior features | `behavior` | `public/translations/*/behavior.json` |
| Settings pages | `settings` | `public/translations/*/settings.json` |
| Auth/Login | `auth` | `public/translations/*/auth.json` |
| Error messages | `errors` | `public/translations/*/errors.json` |

### Step 2: Import the Hook

```typescript
import { useTranslation } from '@/lib/i18n';

// Inside your component:
const { t } = useTranslation('namespace'); // e.g., 'common', 'dashboard'
```

### Step 3: Add Translation Keys

**English** (`public/translations/en/[namespace].json`):
```json
{
  "buttons": {
    "save": "Save",
    "cancel": "Cancel"
  },
  "messages": {
    "success": "Operation successful"
  }
}
```

**Arabic** (`public/translations/ar/[namespace].json`):
```json
{
  "buttons": {
    "save": "حفظ",
    "cancel": "إلغاء"
  },
  "messages": {
    "success": "تمت العملية بنجاح"
  }
}
```

### Step 4: Replace Hardcoded Text

**Before:**
```tsx
<button>Save</button>
<p>Operation successful</p>
```

**After:**
```tsx
<button>{t('buttons.save')}</button>
<p>{t('messages.success')}</p>
```

### Step 5: Handle Variables

**Translation with variables:**
```json
{
  "welcome": "Welcome, {{name}}!",
  "itemCount": "You have {{count}} items"
}
```

**Usage:**
```tsx
<p>{t('welcome', { name: userName })}</p>
<p>{t('itemCount', { count: items.length })}</p>
```

---

## 📝 Common Patterns

### Pattern 1: Simple Text
```tsx
// Before
<h1>Dashboard</h1>

// After
<h1>{t('title')}</h1>
```

### Pattern 2: Conditional Text
```tsx
// Before
<p>{isActive ? 'Active' : 'Inactive'}</p>

// After
<p>{t(isActive ? 'status.active' : 'status.inactive')}</p>
```

### Pattern 3: Pluralization
```tsx
// Before
<p>{count} {count === 1 ? 'item' : 'items'}</p>

// After - Add to JSON:
// "items": "{{count}} items",
// "item": "{{count}} item"
<p>{t(count === 1 ? 'item' : 'items', { count })}</p>
```

### Pattern 4: Lists/Arrays
```tsx
// Before
const statuses = ['Pending', 'Approved', 'Rejected'];

// After - Add to JSON:
// "status": {
//   "pending": "Pending",
//   "approved": "Approved",
//   "rejected": "Rejected"
// }
const statuses = ['pending', 'approved', 'rejected'].map(s => t(`status.${s}`));
```

### Pattern 5: RTL Support
```tsx
import { useLanguage } from '@/lib/i18n';

const { isRTL, direction } = useLanguage();

<div dir={direction}>
  {t('content')}
</div>
```

---

## 🎯 Priority Conversion Order

### Phase 1: High-Impact Pages (Do First)
1. **Login Page** (`src/app/login/page.tsx`)
   - Namespace: `auth`
   - Impact: First thing users see
   
2. **Dashboard Pages**
   - `src/app/dashboard/page.tsx` - Namespace: `dashboard`
   - `src/app/dashboard/principal-dashboard-content.tsx` - Namespace: `dashboard`
   - `src/app/dashboard/teacher-dashboard-content.tsx` - Namespace: `dashboard`

3. **Layout Components**
   - `src/components/layout/topbar.tsx` - Namespace: `common`
   - `src/components/shell/sidebar.tsx` - Namespace: `common`
   - `src/components/shell/topbar.tsx` - Namespace: `common`

### Phase 2: Feature Pages
4. **Principal Tabs** (High visibility)
   - `src/components/principal/tabs/students-tab.tsx` - Namespace: `students`
   - `src/components/principal/tabs/teachers-tab.tsx` - Namespace: `teachers`
   - `src/components/principal/tabs/system-tab.tsx` - Namespace: `settings`

5. **Student Features**
   - `src/features/students/components/student-profile-modal.tsx` - Namespace: `students`

6. **Behavior Features**
   - `src/features/behavior/components/wizard/step-1-student.tsx` - Namespace: `behavior`

### Phase 3: Settings & Remaining
7. **Settings Pages**
   - `src/app/dashboard/settings/page.tsx` - Namespace: `settings`
   - All settings sections

8. **Attendance Pages**
   - `src/app/dashboard/attendance/page.tsx` - Namespace: `attendance`

---

## 🛠️ Helper Scripts

### Find Hardcoded Text
```bash
# Find all hardcoded Arabic text
python scripts/python/convert-to-translations.py src/app

# Find specific component
python scripts/python/convert-to-translations.py src/components/principal/tabs
```

### Test Translations
```bash
# Start dev server
npm run dev

# Visit page and toggle language
# Check browser console for "Translation missing" warnings
```

---

## ✅ Verification Checklist

After converting a component:

- [ ] No hardcoded English text remains
- [ ] No hardcoded Arabic text remains
- [ ] All translation keys exist in both en and ar JSON files
- [ ] Language toggle works correctly
- [ ] RTL layout works for Arabic
- [ ] No console errors about missing translations
- [ ] Component renders correctly in both languages

---

## 🚨 Common Mistakes to Avoid

### ❌ Don't Do This:
```tsx
// Hardcoded fallback
{t('key') || 'Fallback Text'}

// Mixing languages
{language === 'ar' ? 'نص عربي' : 'English text'}

// Forgetting namespace
const { t } = useTranslation(); // Missing namespace!
```

### ✅ Do This Instead:
```tsx
// Proper translation
{t('key')}

// Use translation system
{t('text')}

// Specify namespace
const { t } = useTranslation('dashboard');
```

---

## 📊 Track Your Progress

Update `docs/TRANSLATION_STATUS_SUMMARY.md` as you convert components:

```markdown
### Converted Components
- ✅ `src/app/login/page.tsx` - Login page
- ✅ `src/app/dashboard/page.tsx` - Dashboard
```

---

## 🎓 Advanced Features

### Multiple Namespaces
```tsx
import { useNamespaces } from '@/lib/i18n';

const { t, isReady } = useNamespaces(['common', 'dashboard', 'students']);

if (!isReady) return <Loading />;

return (
  <>
    {t('common.buttons.save')}
    {t('dashboard.title')}
    {t('students.list')}
  </>
);
```

### Formatted Translations
```tsx
import { useFormattedTranslation } from '@/lib/i18n';

const { tf, formatNumber, formatDate } = useFormattedTranslation();

<p>{formatNumber(1234.56)}</p> // 1,234.56 or ١٬٢٣٤٫٥٦
<p>{formatDate(new Date())}</p> // Localized date
```

### Preload Translations
```tsx
import { usePreloadNamespace } from '@/lib/i18n';

// Preload in background
usePreloadNamespace('students');
```

---

## 🎯 Quick Reference

| Task | Code |
|------|------|
| Import hook | `import { useTranslation } from '@/lib/i18n';` |
| Use hook | `const { t } = useTranslation('namespace');` |
| Simple text | `{t('key')}` |
| With variables | `{t('key', { var: value })}` |
| Nested keys | `{t('section.subsection.key')}` |
| Get language | `const { language } = useLanguage();` |
| Check RTL | `const { isRTL } = useLanguage();` |
| Get direction | `const { direction } = useLanguage();` |

---

## 💡 Tips for Speed

1. **Convert similar components together** - Copy/paste translation keys
2. **Use find/replace** - Replace common patterns quickly
3. **Test frequently** - Catch issues early
4. **Start with small components** - Build confidence
5. **Use the helper script** - Identify all hardcoded text at once

---

## 🎉 You're Ready!

The translation system is production-ready with world-class performance. Just follow this guide to convert any component in minutes!

**Questions?** Check the existing converted components for examples:
- `src/features/scanner/states/PermissionDenied.tsx`
- `src/components/lesson-swap/lesson-swap-section.tsx`
