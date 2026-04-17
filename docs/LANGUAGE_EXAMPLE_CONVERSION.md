# Language System - Example Conversion

This document shows a complete before/after example of converting a component to use the language system.

## Before: Hardcoded Arabic Text

```tsx
'use client';

import { useState } from 'react';
import { Search, Plus, Filter } from 'lucide-react';

export function StudentListPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            الطلاب
          </h1>
          <p className="text-gray-600 mt-1">
            إدارة بيانات الطلاب
          </p>
        </div>
        
        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2">
          <Plus className="w-5 h-5" />
          إضافة طالب
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن طالب..."
            className="w-full pr-10 pl-4 py-3 border rounded-lg"
          />
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-lg shadow">
        {students.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">لا توجد بيانات</p>
          </div>
        ) : (
          <div className="divide-y">
            {students.map((student) => (
              <div key={student.id} className="p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{student.name}</h3>
                  <p className="text-sm text-gray-600">
                    الصف {student.grade} - الشعبة {student.section}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded">
                    تعديل
                  </button>
                  <button className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded">
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

## After: Bilingual with Language Chooser

```tsx
'use client';

import { useState } from 'react';
import { Search, Plus, Filter } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/use-translation';
import { LanguageChooser } from '@/components/language-chooser';

export function StudentListPage() {
  const { t, language } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-gray-900">
              {t('student.students')}
            </h1>
            <LanguageChooser variant="compact" />
          </div>
          <p className="text-gray-600 mt-1">
            {t('إدارة بيانات الطلاب', 'Manage student data')}
          </p>
        </div>
        
        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors">
          <Plus className="w-5 h-5" />
          {t('common.add')} {t('student.student')}
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 ${
            language === 'ar' ? 'right-3' : 'left-3'
          }`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('ابحث عن طالب...', 'Search for a student...')}
            className={`w-full py-3 border rounded-lg ${
              language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          />
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-lg shadow">
        {students.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">{t('messages.noData')}</p>
          </div>
        ) : (
          <div className="divide-y">
            {students.map((student) => (
              <div key={student.id} className="p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">
                    {language === 'ar' ? student.full_name_ar : student.full_name_en}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {t('student.grade')} {student.grade} - {t('student.section')} {student.section}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors">
                    {t('common.edit')}
                  </button>
                  <button className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors">
                    {t('common.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

## Key Changes Explained

### 1. Import Language Hooks
```tsx
import { useTranslation } from '@/lib/i18n/use-translation';
import { LanguageChooser } from '@/components/language-chooser';
```

### 2. Use the Hook
```tsx
const { t, language } = useTranslation();
```

### 3. Replace Hardcoded Text

**Before:**
```tsx
<h1>الطلاب</h1>
```

**After:**
```tsx
<h1>{t('student.students')}</h1>
```

### 4. Add Language Chooser
```tsx
<LanguageChooser variant="compact" />
```

### 5. Handle RTL/LTR Layouts

**Icon Position:**
```tsx
<Search className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 ${
  language === 'ar' ? 'right-3' : 'left-3'
}`} />
```

**Input Padding:**
```tsx
className={`w-full py-3 border rounded-lg ${
  language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
}`}
```

**Input Direction:**
```tsx
dir={language === 'ar' ? 'rtl' : 'ltr'}
```

### 6. Display Bilingual Data

**Before:**
```tsx
<h3>{student.name}</h3>
```

**After:**
```tsx
<h3>
  {language === 'ar' ? student.full_name_ar : student.full_name_en}
</h3>
```

## Alternative: Using Logical Properties

Instead of conditional classes, you can use Tailwind's logical properties:

```tsx
// Instead of this:
className={`${language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'}`}

// Use this:
className="ps-10 pe-4"  // ps = padding-start, pe = padding-end
```

This automatically handles RTL/LTR based on the document direction.

## Complete Example with Logical Properties

```tsx
'use client';

import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/use-translation';
import { LanguageChooser } from '@/components/language-chooser';

export function StudentListPage() {
  const { t, language } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-gray-900">
              {t('student.students')}
            </h1>
            <LanguageChooser variant="compact" />
          </div>
          <p className="text-gray-600 mt-1">
            {t('إدارة بيانات الطلاب', 'Manage student data')}
          </p>
        </div>
        
        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors">
          <Plus className="w-5 h-5" />
          {t('common.add')} {t('student.student')}
        </button>
      </div>

      {/* Search Bar - Using Logical Properties */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('ابحث عن طالب...', 'Search for a student...')}
            className="w-full ps-10 pe-4 py-3 border rounded-lg"
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          />
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-lg shadow">
        {students.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">{t('messages.noData')}</p>
          </div>
        ) : (
          <div className="divide-y">
            {students.map((student) => (
              <div key={student.id} className="p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">
                    {language === 'ar' ? student.full_name_ar : student.full_name_en}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {t('student.grade')} {student.grade} - {t('student.section')} {student.section}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors">
                    {t('common.edit')}
                  </button>
                  <button className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors">
                    {t('common.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

## Benefits of This Approach

### ✅ User Benefits
- Can switch language instantly
- UI adapts to their preference
- Consistent experience across app
- Proper text direction (RTL/LTR)

### ✅ Developer Benefits
- Reusable translation keys
- Type-safe translations
- Easy to maintain
- Consistent API
- No duplication

### ✅ Code Quality
- Single source of truth for translations
- Easy to add new languages
- Testable
- Maintainable
- Scalable

## Testing Checklist

After conversion, verify:

- [ ] Component renders in Arabic
- [ ] Component renders in English
- [ ] Language chooser works
- [ ] Text direction is correct (RTL/LTR)
- [ ] Icons are properly positioned
- [ ] Layout doesn't break
- [ ] Text doesn't overflow
- [ ] Buttons work in both languages
- [ ] Forms have correct input direction
- [ ] No console errors

## Common Pitfalls to Avoid

### ❌ Don't: Hardcode Direction
```tsx
<div className="text-right">  // Always RTL
```

### ✅ Do: Use Logical Properties
```tsx
<div className="text-start">  // RTL in Arabic, LTR in English
```

### ❌ Don't: Duplicate Translations
```tsx
<button>{t('حفظ', 'Save')}</button>
<button>{t('حفظ', 'Save')}</button>  // Duplicated
```

### ✅ Do: Use Translation Keys
```tsx
<button>{t('common.save')}</button>
<button>{t('common.save')}</button>  // Reusable
```

### ❌ Don't: Forget Input Direction
```tsx
<input type="text" />  // No direction specified
```

### ✅ Do: Set Input Direction
```tsx
<input type="text" dir={language === 'ar' ? 'rtl' : 'ltr'} />
```

## Summary

Converting a component to support multiple languages involves:

1. Import language hooks
2. Replace hardcoded text with `t()` calls
3. Add language chooser
4. Handle RTL/LTR layouts
5. Use logical CSS properties
6. Test in both languages

The result is a component that works seamlessly in both Arabic and English with proper text direction and layout.
