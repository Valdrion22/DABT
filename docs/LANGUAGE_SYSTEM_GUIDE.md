# Language System Guide

## Overview

The Dabt platform now supports **bilingual content** with Arabic and English. The system automatically handles:
- Language switching
- RTL/LTR direction changes
- Persistent language preferences
- Translation management

## Quick Start

### 1. Add Language Chooser to Your Component

```tsx
import { LanguageChooser } from '@/components/language-chooser';

function MyComponent() {
  return (
    <div>
      {/* Default toggle style */}
      <LanguageChooser />
      
      {/* Compact button style */}
      <LanguageChooser variant="compact" />
      
      {/* Icon only (for mobile) */}
      <LanguageChooser variant="icon-only" />
    </div>
  );
}
```

### 2. Use Translations in Your Component

```tsx
import { useLanguage } from '@/hooks/use-language';

function MyComponent() {
  const { t, language, isRTL } = useLanguage();
  
  return (
    <div>
      <h1>{t('مرحباً', 'Hello')}</h1>
      <p>Current language: {language}</p>
      <p>Is RTL: {isRTL ? 'Yes' : 'No'}</p>
    </div>
  );
}
```

### 3. Use Translation Keys (Recommended)

```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function MyComponent() {
  const { t, ti, tp } = useTranslation();
  
  return (
    <div>
      {/* Simple translation */}
      <h1>{t('common.save')}</h1>
      
      {/* Translation with interpolation */}
      <p>{ti('time.daysAgo', { count: 5 })}</p>
      
      {/* Pluralization */}
      <p>{tp(3, 'student', 'students')}</p>
    </div>
  );
}
```

## Language Chooser Variants

### Default (Toggle Switch)
```tsx
<LanguageChooser />
```
Beautiful toggle switch with Arabic and English labels. Best for desktop headers.

### Compact
```tsx
<LanguageChooser variant="compact" showIcon={false} />
```
Small button showing the opposite language. Best for topbars and toolbars.

### Icon Only
```tsx
<LanguageChooser variant="icon-only" />
```
Globe icon only. Best for mobile navigation or tight spaces.

### Dropdown
```tsx
import { LanguageDropdown } from '@/components/language-chooser';

<LanguageDropdown />
```
Select dropdown style. Alternative UI pattern.

### Minimal Toggle
```tsx
import { LanguageToggle } from '@/components/language-chooser';

<LanguageToggle />
```
Simple text link. Minimal footprint.

## Translation System

### Available Translation Keys

The system includes pre-defined translations for:

- **Common UI**: save, cancel, delete, edit, add, search, etc.
- **Authentication**: login, logout, email, password, etc.
- **Students**: student, grade, section, status, etc.
- **Attendance**: present, absent, late, excused, etc.
- **Behavior**: incident, severity, positive, negative, etc.
- **Dashboard**: overview, statistics, reports, etc.
- **Time & Date**: today, yesterday, days of week, months
- **Roles**: teacher, principal, student affairs, etc.
- **Messages**: success/error messages, confirmations
- **Validation**: form validation messages
- **Exits**: exit requests, approvals, etc.

### Adding New Translations

Edit `src/lib/i18n/translations.ts`:

```typescript
export const translations = {
  // ... existing translations
  
  myNewSection: {
    title: { ar: 'العنوان', en: 'Title' },
    description: { ar: 'الوصف', en: 'Description' },
    action: { ar: 'إجراء', en: 'Action' },
  },
} as const;
```

### Using Translation Keys

```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function MyComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('myNewSection.title')}</h1>
      <p>{t('myNewSection.description')}</p>
      <button>{t('myNewSection.action')}</button>
    </div>
  );
}
```

## Advanced Features

### Inline Translations (Quick Method)

For one-off translations without adding to the translation file:

```tsx
import { useLanguage } from '@/hooks/use-language';

function MyComponent() {
  const { t } = useLanguage();
  
  return (
    <h1>{t('مرحباً بك', 'Welcome')}</h1>
  );
}
```

### Translation with Interpolation

```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function MyComponent() {
  const { ti } = useTranslation();
  const count = 5;
  
  return (
    <p>{ti('time.daysAgo', { count })}</p>
    // Output: "منذ 5 يوم" or "5 days ago"
  );
}
```

### Pluralization

```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function MyComponent() {
  const { tp } = useTranslation();
  const studentCount = 3;
  
  return (
    <p>{tp(studentCount, 'طالب', 'طلاب')}</p>
    // Output: "3 طلاب" (Arabic has special plural rules)
  );
}
```

### Bilingual Display

Show both languages at once:

```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function StudentCard({ student }) {
  const { tl } = useTranslation();
  
  return (
    <div>
      <h2>{tl('student.fullName', 'ar')}</h2>
      <p className="text-gray-500">{tl('student.fullName', 'en')}</p>
    </div>
  );
}
```

### Conditional Rendering Based on Language

```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function MyComponent() {
  const { isArabic, isEnglish } = useTranslation();
  
  return (
    <div>
      {isArabic && <ArabicSpecificComponent />}
      {isEnglish && <EnglishSpecificComponent />}
    </div>
  );
}
```

## Best Practices

### 1. Use Translation Keys for Reusable Text

❌ **Don't:**
```tsx
<button>{t('حفظ', 'Save')}</button>
<button>{t('حفظ', 'Save')}</button> // Duplicated
```

✅ **Do:**
```tsx
<button>{t('common.save')}</button>
<button>{t('common.save')}</button> // Reusable
```

### 2. Keep Translations Close to UI

For component-specific text that won't be reused, inline translations are fine:

```tsx
<h1>{t('مرحباً في لوحة التحكم', 'Welcome to Dashboard')}</h1>
```

### 3. Handle RTL Layout

The system automatically sets `dir="rtl"` or `dir="ltr"` on the `<html>` tag. Use logical CSS properties:

```css
/* ❌ Don't use directional properties */
margin-left: 1rem;
padding-right: 2rem;

/* ✅ Use logical properties */
margin-inline-start: 1rem;
padding-inline-end: 2rem;
```

Or use Tailwind's logical utilities:

```tsx
<div className="ms-4 pe-8">
  {/* ms = margin-start, pe = padding-end */}
</div>
```

### 4. Test Both Languages

Always test your UI in both Arabic and English to ensure:
- Text doesn't overflow
- Layout works in both RTL and LTR
- Icons and images are properly positioned

### 5. Date and Number Formatting

Use locale-aware formatting:

```tsx
// Dates
const date = new Date();
const formatted = date.toLocaleDateString(
  language === 'ar' ? 'ar-SA' : 'en-US',
  { year: 'numeric', month: 'long', day: 'numeric' }
);

// Numbers
const number = 1234.56;
const formatted = number.toLocaleString(
  language === 'ar' ? 'ar-SA' : 'en-US'
);
```

## Where Language Chooser is Already Added

The language chooser is already integrated in:

1. **Login Page** - Top right corner
2. **Dashboard Topbar** - Next to notifications (compact on desktop, icon on mobile)
3. **All Dashboard Pages** - Via the topbar

## Migration Guide

### Converting Existing Components

If you have existing components with hardcoded text:

**Before:**
```tsx
function MyComponent() {
  return (
    <div>
      <h1>الطلاب</h1>
      <button>إضافة طالب</button>
    </div>
  );
}
```

**After:**
```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

function MyComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('student.students')}</h1>
      <button>{t('common.add')} {t('student.student')}</button>
    </div>
  );
}
```

## Troubleshooting

### Language not persisting after refresh
- Check that localStorage is enabled in the browser
- Verify the `LanguageProvider` is wrapping your app in `layout.tsx`

### Direction not changing
- Ensure `LanguageProvider` is properly set up
- Check that the `useLanguage` hook is being called in a client component

### Translations not showing
- Verify the translation key exists in `src/lib/i18n/translations.ts`
- Check for typos in the key path (e.g., `common.save` not `common.Save`)

### Hydration errors
- Make sure you're using `'use client'` directive in components that use language hooks
- The `LanguageProvider` handles hydration properly, but child components must be client components

## Examples

### Complete Example: Bilingual Form

```tsx
'use client';

import { useState } from 'react';
import { useTranslation } from '@/lib/i18n/use-translation';
import { LanguageChooser } from '@/components/language-chooser';

export function StudentForm() {
  const { t, language } = useTranslation();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({ name, grade });
  };
  
  return (
    <div className="p-6">
      {/* Language chooser in header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          {t('student.students')}
        </h1>
        <LanguageChooser variant="compact" />
      </div>
      
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            {t('student.fullName')}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
            placeholder={t('student.fullName')}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">
            {t('student.grade')}
          </label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="">{t('common.select')}</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
          </select>
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-6 py-2 bg-purple-600 text-white rounded-lg"
          >
            {t('common.save')}
          </button>
          <button
            type="button"
            className="px-6 py-2 bg-gray-200 rounded-lg"
          >
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </div>
  );
}
```

## Summary

The language system is now fully integrated into your application. You can:

1. ✅ Switch between Arabic and English with the `LanguageChooser` component
2. ✅ Use translations with the `useLanguage()` or `useTranslation()` hooks
3. ✅ Add new translations to `src/lib/i18n/translations.ts`
4. ✅ Language preference persists in localStorage
5. ✅ RTL/LTR direction changes automatically
6. ✅ All existing pages work with the language system

Start using it in your components today!
