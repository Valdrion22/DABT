# Language System - Quick Reference

## 🚀 Quick Start

### Add Language Chooser
```tsx
import { LanguageChooser } from '@/components/language-chooser';

<LanguageChooser />                    // Toggle switch
<LanguageChooser variant="compact" />  // Button
<LanguageChooser variant="icon-only" /> // Icon only
```

### Use Translations
```tsx
import { useLanguage } from '@/hooks/use-language';

const { t, language, isRTL } = useLanguage();

<h1>{t('مرحباً', 'Hello')}</h1>
```

### Use Translation Keys
```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

const { t, ti, tp } = useTranslation();

<button>{t('common.save')}</button>
<p>{ti('time.daysAgo', { count: 5 })}</p>
<span>{tp(3, 'student', 'students')}</span>
```

## 📚 Common Translation Keys

### UI Actions
```tsx
t('common.save')      // حفظ / Save
t('common.cancel')    // إلغاء / Cancel
t('common.delete')    // حذف / Delete
t('common.edit')      // تعديل / Edit
t('common.add')       // إضافة / Add
t('common.search')    // بحث / Search
t('common.back')      // رجوع / Back
t('common.next')      // التالي / Next
t('common.close')     // إغلاق / Close
```

### Authentication
```tsx
t('auth.login')       // تسجيل الدخول / Login
t('auth.logout')      // تسجيل الخروج / Logout
t('auth.email')       // البريد الإلكتروني / Email
t('auth.password')    // كلمة المرور / Password
```

### Students
```tsx
t('student.student')   // طالب / Student
t('student.students')  // الطلاب / Students
t('student.fullName')  // الاسم الكامل / Full Name
t('student.grade')     // الصف / Grade
t('student.section')   // الشعبة / Section
```

### Status
```tsx
t('student.active')    // نشط / Active
t('student.inactive')  // غير نشط / Inactive
t('behavior.pending')  // قيد الانتظار / Pending
t('behavior.resolved') // تم الحل / Resolved
```

### Messages
```tsx
t('messages.saveSuccess')    // تم الحفظ بنجاح / Saved successfully
t('messages.saveError')      // فشل الحفظ / Failed to save
t('messages.deleteSuccess')  // تم الحذف بنجاح / Deleted successfully
t('messages.noData')         // لا توجد بيانات / No data available
```

## 🎨 Styling for RTL/LTR

### Use Logical Properties
```tsx
// ❌ Don't
<div className="ml-4 pr-8">

// ✅ Do
<div className="ms-4 pe-8">
```

### Tailwind Logical Utilities
- `ms-4` = margin-start (right in RTL, left in LTR)
- `me-4` = margin-end (left in RTL, right in LTR)
- `ps-4` = padding-start
- `pe-4` = padding-end
- `start-0` = left in LTR, right in RTL
- `end-0` = right in LTR, left in RTL

## 🔧 Hooks API

### useLanguage()
```tsx
const {
  language,    // 'ar' | 'en'
  setLanguage, // (lang: 'ar' | 'en') => void
  isRTL,       // boolean
  isLoaded,    // boolean
  t,           // (ar: string, en: string) => string
} = useLanguage();
```

### useTranslation()
```tsx
const {
  t,           // (key: string) => string
  ti,          // (key: string, params: object) => string
  tp,          // (count: number, singular: string, plural: string) => string
  tl,          // (key: string, lang: 'ar' | 'en') => string
  language,    // 'ar' | 'en'
  setLanguage, // (lang: 'ar' | 'en') => void
  isRTL,       // boolean
  isArabic,    // boolean
  isEnglish,   // boolean
} = useTranslation();
```

## 📝 Adding New Translations

Edit `src/lib/i18n/translations.ts`:

```typescript
export const translations = {
  mySection: {
    title: { ar: 'العنوان', en: 'Title' },
    subtitle: { ar: 'العنوان الفرعي', en: 'Subtitle' },
  },
} as const;
```

Use it:
```tsx
t('mySection.title')
```

## 🌍 Date & Number Formatting

```tsx
const { language } = useLanguage();

// Dates
const date = new Date();
date.toLocaleDateString(
  language === 'ar' ? 'ar-SA' : 'en-US',
  { year: 'numeric', month: 'long', day: 'numeric' }
);

// Numbers
const num = 1234.56;
num.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US');
```

## ✅ Checklist for New Components

- [ ] Add `'use client'` if using language hooks
- [ ] Import `useLanguage` or `useTranslation`
- [ ] Replace hardcoded text with `t()` calls
- [ ] Use logical CSS properties (ms, me, ps, pe)
- [ ] Test in both Arabic and English
- [ ] Check RTL layout works correctly
- [ ] Verify text doesn't overflow

## 🎯 Common Patterns

### Bilingual Display
```tsx
<div>
  <h2 className="text-xl">{student.full_name_ar}</h2>
  <p className="text-gray-500">{student.full_name_en}</p>
</div>
```

### Conditional Content
```tsx
const { isArabic } = useTranslation();

{isArabic ? <ArabicComponent /> : <EnglishComponent />}
```

### Form Input Direction
```tsx
<input
  dir={language === 'ar' ? 'rtl' : 'ltr'}
  placeholder={t('common.search')}
/>
```

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Language not persisting | Check localStorage is enabled |
| Direction not changing | Verify `LanguageProvider` in layout.tsx |
| Translations not showing | Check translation key exists and spelling |
| Hydration errors | Add `'use client'` directive |

## 📍 Where It's Already Integrated

✅ Login Page (top right)
✅ Dashboard Topbar (next to notifications)
✅ All Dashboard Pages (via topbar)

## 🔗 Full Documentation

See `docs/LANGUAGE_SYSTEM_GUIDE.md` for complete documentation.
