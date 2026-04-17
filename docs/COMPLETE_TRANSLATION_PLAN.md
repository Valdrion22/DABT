# Complete Translation Implementation Plan

## Goal
Convert ALL components to use 100% pure language switching:
- **Arabic mode** = Only Arabic text (no English)
- **English mode** = Only English text (no Arabic)
- **No mixed bilingual displays** (except where showing both names is data, like student names)

## Current Status
✅ Language system infrastructure complete
✅ Language chooser component created
✅ Translation hooks available
✅ 200+ translation keys defined
❌ Most components still have hardcoded text
❌ Many components show bilingual text simultaneously

## Translation Strategy

### Phase 1: Expand Translation Keys (PRIORITY)
Add all missing translations to `src/lib/i18n/translations.ts`

### Phase 2: Convert High-Priority Components
Main dashboards and frequently used pages

### Phase 3: Convert Medium-Priority Components  
Settings, modals, forms

### Phase 4: Convert Low-Priority Components
Utility components, less-used pages

### Phase 5: Remove All Bilingual Displays
Replace "Arabic / English" with language-aware display

## Required New Translation Keys

Add these to `src/lib/i18n/translations.ts`:

```typescript
export const translations = {
  // ... existing translations ...
  
  // Dashboard Stats
  stats: {
    attendanceRate: { ar: 'نسبة الحضور', en: 'Attendance Rate' },
    studentsMarked: { ar: 'الطلاب المسجلون', en: 'Students Marked' },
    classesToday: { ar: 'الحصص اليوم', en: 'Classes Today' },
    needsAttention: { ar: 'يحتاج انتباه', en: 'Needs Attention' },
    totalStudents: { ar: 'إجمالي الطلاب', en: 'Total Students' },
    activeExits: { ar: 'الخروج النشط', en: 'Active Exits' },
    incidentsToday: { ar: 'الحوادث اليوم', en: 'Incidents Today' },
    completed: { ar: 'مكتمل', en: 'Completed' },
    pending: { ar: 'قيد الانتظار', en: 'Pending' },
    studentsPending: { ar: 'طلاب في الانتظار', en: 'students still pending' },
  },
  
  // Schedule
  schedule: {
    schedule: { ar: 'الجدول', en: 'Schedule' },
    scheduleForToday: { ar: 'جدول اليوم', en: 'Schedule for Today' },
    currentLesson: { ar: 'الحصة الحالية', en: 'Current Lesson' },
    nextLesson: { ar: 'الحصة التالية', en: 'Next Lesson' },
    period: { ar: 'الحصة', en: 'Period' },
    periods: { ar: 'الحصص', en: 'Periods' },
    periodDuration: { ar: 'مدة الحصة', en: 'Period Duration' },
    breakDuration: { ar: 'مدة الاستراحة', en: 'Break Duration' },
    mainBreak: { ar: 'الاستراحة الرئيسية', en: 'Main Break' },
    notMarked: { ar: 'غير مسجل', en: 'not marked' },
  },
  
  // Teachers
  teachers: {
    teacher: { ar: 'معلم', en: 'Teacher' },
    teachers: { ar: 'المعلمون', en: 'Teachers' },
    teacherManagement: { ar: 'إدارة المعلمين', en: 'Teacher Management' },
    totalTeachers: { ar: 'إجمالي المعلمين', en: 'Total Teachers' },
    activeNow: { ar: 'نشط الآن', en: 'Active Now' },
    needsReview: { ar: 'يحتاج مراجعة', en: 'Needs Review' },
    avgResponse: { ar: 'متوسط الاستجابة', en: 'Avg Response' },
    teachingNow: { ar: 'يدرس الآن', en: 'Teaching Now' },
    exitApprovals: { ar: 'موافقات الخروج', en: 'Exit Approvals' },
    behaviorReports: { ar: 'تقارير السلوك', en: 'Behavior Reports' },
    responseTime: { ar: 'وقت الاستجابة', en: 'Response Time' },
    message: { ar: 'رسالة', en: 'Message' },
    excellent: { ar: 'ممتاز', en: 'Excellent' },
    good: { ar: 'جيد', en: 'Good' },
    fair: { ar: 'مقبول', en: 'Fair' },
  },
  
  // Search & Filters
  search: {
    searchPlaceholder: { ar: 'ابحث...', en: 'Search...' },
    searchByName: { ar: 'ابحث بالاسم...', en: 'Search by name...' },
    searchStudents: { ar: 'ابحث عن طالب...', en: 'Search for a student...' },
    searchTeachers: { ar: 'ابحث عن معلم...', en: 'Search for a teacher...' },
    quickFilters: { ar: 'تصفية سريعة', en: 'Quick Filters' },
    clearFilter: { ar: 'مسح التصفية', en: 'Clear Filter' },
    noStudentsFound: { ar: 'لم يتم العثور على طلاب', en: 'No students found' },
    studentsFound: { ar: 'طالب تم العثور عليه', en: 'Students Found' },
  },
  
  // Actions
  actions: {
    print: { ar: 'طباعة', en: 'Print' },
    export: { ar: 'تصدير', en: 'Export' },
    import: { ar: 'استيراد', en: 'Import' },
    refresh: { ar: 'تحديث', en: 'Refresh' },
    select: { ar: 'اختيار', en: 'Select' },
    selectAll: { ar: 'اختيار الكل', en: 'Select All' },
    deselectAll: { ar: 'إلغاء اختيار الكل', en: 'Deselect All' },
    continue: { ar: 'متابعة', en: 'Continue' },
    dismiss: { ar: 'تجاهل', en: 'Dismiss' },
    dismissAll: { ar: 'تجاهل الكل', en: 'Dismiss All' },
    create: { ar: 'إنشاء', en: 'Create' },
    update: { ar: 'تحديث', en: 'Update' },
    remove: { ar: 'إزالة', en: 'Remove' },
  },
  
  // Status & Performance
  status: {
    youAreFree: { ar: 'أنت حر', en: "You're Free" },
    inLesson: { ar: 'في حصة', en: 'In Lesson' },
    breakTime: { ar: 'وقت الاستراحة', en: 'Break Time' },
    online: { ar: 'متصل', en: 'Online' },
    offline: { ar: 'غير متصل', en: 'Offline' },
    available: { ar: 'متاح', en: 'Available' },
    busy: { ar: 'مشغول', en: 'Busy' },
    away: { ar: 'بعيد', en: 'Away' },
  },
  
  // Wizard & Steps
  wizard: {
    selectStudents: { ar: 'اختر الطلاب', en: 'Select students' },
    whoDidGreat: { ar: 'من قام بعمل رائع؟ يمكنك اختيار عدة طلاب', en: 'Who did something great? You can select multiple students' },
    whoNeedsAttention: { ar: 'من يحتاج انتباه؟ يمكنك اختيار عدة طلاب', en: 'Who needs attention? You can select multiple students' },
    pickPositiveBehavior: { ar: 'اختر السلوك الإيجابي للتقدير', en: 'Pick the positive behavior to recognize' },
    selectBehaviorNeedsAttention: { ar: 'اختر السلوك الذي يحتاج انتباه', en: 'Select the behavior that needs attention' },
    stepOf: { ar: 'خطوة {current} من {total}', en: 'Step {current} of {total}' },
  },
  
  // Profile & Reports
  profile: {
    studentProfile: { ar: 'ملف الطالب', en: 'Student Profile' },
    studentProfileReport: { ar: 'تقرير ملف الطالب', en: 'Student Profile Report' },
    basicInformation: { ar: 'المعلومات الأساسية', en: 'Basic Information' },
    completeInformation: { ar: 'معلومات كاملة وسجل الطالب', en: 'Complete student information and history' },
    personId: { ar: 'الرقم الشخصي', en: 'Person ID' },
    gradeAndSection: { ar: 'الصف والشعبة', en: 'Grade & Section' },
    generatedOn: { ar: 'تاريخ الإصدار', en: 'Generated on' },
    riskLevel: { ar: 'مستوى المخاطر', en: 'Risk Level' },
    lowRisk: { ar: 'مخاطر منخفضة', en: 'Low Risk' },
    mediumRisk: { ar: 'مخاطر متوسطة', en: 'Medium Risk' },
    highRisk: { ar: 'مخاطر عالية', en: 'High Risk' },
  },
  
  // System & Settings
  system: {
    system: { ar: 'النظام', en: 'System' },
    systemSettings: { ar: 'إعدادات النظام', en: 'System Settings' },
    manageSchedules: { ar: 'إدارة الجداول والقواعد والسياسات', en: 'Manage schedules, rules, and policies' },
    scheduleTemplates: { ar: 'قوالب الجدول', en: 'Schedule Templates' },
    calendarView: { ar: 'عرض التقويم', en: 'Calendar View' },
    exitRules: { ar: 'قواعد الخروج', en: 'Exit Rules' },
    exitRulesConfig: { ar: 'تكوين قواعد الخروج', en: 'Exit Rules Configuration' },
    behaviorEscalation: { ar: 'تصعيد السلوك', en: 'Behavior Escalation' },
    behaviorEscalationRules: { ar: 'قواعد تصعيد السلوك', en: 'Behavior Escalation Rules' },
    maxExitDuration: { ar: 'الحد الأقصى لمدة الخروج', en: 'Maximum Exit Duration' },
    maxConcurrentExits: { ar: 'الحد الأقصى للخروج المتزامن', en: 'Maximum Concurrent Exits' },
    allowEmergencyOverride: { ar: 'السماح بتجاوز الطوارئ', en: 'Allow emergency override' },
    notifyParent: { ar: 'إخطار ولي الأمر', en: 'Notify Parent' },
    notifyPrincipal: { ar: 'إخطار المدير', en: 'Notify Principal' },
    firstOffense: { ar: 'المخالفة الأولى', en: '1st Offense' },
    secondOffense: { ar: 'المخالفة الثانية', en: '2nd Offense' },
    thirdOffense: { ar: 'المخالفة الثالثة', en: '3rd Offense' },
    createTemplate: { ar: 'إنشاء قالب', en: 'Create Template' },
    bulkAssignment: { ar: 'تعيين جماعي', en: 'Bulk Assignment' },
    saveExitRules: { ar: 'حفظ قواعد الخروج', en: 'Save Exit Rules' },
    saveEscalationRules: { ar: 'حفظ قواعد التصعيد', en: 'Save Escalation Rules' },
    isDefault: { ar: 'افتراضي', en: 'Default' },
  },
  
  // Quick Actions
  quickActions: {
    allStudents: { ar: 'جميع الطلاب', en: 'All Students' },
    liveView: { ar: 'العرض المباشر', en: 'Live View' },
    findStudent: { ar: 'البحث عن طالب', en: 'Find Student' },
    manageAllStudents: { ar: 'إدارة جميع الطلاب في المدرسة', en: 'Manage all students in the school' },
  },
  
  // Trends & Analytics
  trends: {
    fromYesterday: { ar: 'من الأمس', en: 'from yesterday' },
    immediateReview: { ar: 'مراجعة فورية مطلوبة', en: 'Immediate review required' },
    attendanceTrend: { ar: 'اتجاه الحضور', en: 'Attendance Trend' },
    dailyAttendanceRates: { ar: 'معدلات الحضور اليومية', en: 'Daily attendance rates' },
  },
};
```

## Component Conversion Template

### Before (Hardcoded):
```tsx
<h3>Attendance Rate</h3>
<p>94.2%</p>
```

### After (Translated):
```tsx
import { useTranslation } from '@/lib/i18n/use-translation';

const { t } = useTranslation();

<h3>{t('stats.attendanceRate')}</h3>
<p>94.2%</p>
```

## Files to Convert (Priority Order)

### HIGH PRIORITY (Do First)
1. `src/app/dashboard/teacher-dashboard-content.tsx`
2. `src/app/dashboard/principal-dashboard-content.tsx`
3. `src/features/students/components/student-profile-modal.tsx`
4. `src/features/behavior/components/wizard/step-1-student.tsx`
5. `src/components/layout/topbar.tsx`
6. `src/components/layout/sidebar.tsx`

### MEDIUM PRIORITY
7. `src/app/dashboard/settings/page.tsx`
8. `src/components/principal/tabs/system-tab.tsx`
9. `src/components/principal/tabs/teachers-tab.tsx`
10. `src/components/principal/tabs/analytics-tab.tsx`
11. `src/features/behavior/components/wizard/step-2-violation.tsx`
12. `src/app/dashboard/dashboard-client.tsx`

### LOW PRIORITY
13. All remaining component files with hardcoded text

## Bilingual Display Removal

### Current Problem:
```tsx
<div>الاسم الكامل (عربي) / Full Name (Arabic)</div>
<div>الجنس / Gender</div>
```

### Solution:
```tsx
const { t, language } = useTranslation();

<div>{t('student.fullName')} ({language === 'ar' ? 'عربي' : 'Arabic'})</div>
<div>{t('student.gender')}</div>
```

### For Data Fields (Student Names):
Keep bilingual when it's actual data, but show based on language:

```tsx
// Show appropriate name based on language
{language === 'ar' ? student.full_name_ar : student.full_name_en}

// Or show both if it's a profile/report
<div>
  <div className="text-lg">{student.full_name_ar}</div>
  <div className="text-sm text-gray-500">{student.full_name_en}</div>
</div>
```

## Implementation Steps

### Step 1: Add All Missing Translations
Copy the new translation keys above into `src/lib/i18n/translations.ts`

### Step 2: Convert One Component at a Time
For each component:
1. Add import: `import { useTranslation } from '@/lib/i18n/use-translation';`
2. Add hook: `const { t, language } = useTranslation();`
3. Replace all hardcoded text with `t('key')`
4. Test in both Arabic and English
5. Verify no mixed bilingual displays remain

### Step 3: Test Each Component
- Switch to Arabic → All text should be Arabic
- Switch to English → All text should be English
- No "Arabic / English" mixed displays
- Layout works in both RTL and LTR

### Step 4: Verify Data Display
- Student names: Show based on language preference
- Dates: Format based on language
- Numbers: Format based on language

## Automated Conversion Script

You can use this regex pattern to find hardcoded text:
```regex
>[A-Za-z\s]{3,}<
```

This finds English text between JSX tags that needs translation.

## Quality Checklist

For each converted component:
- [ ] All UI text uses translation keys
- [ ] No hardcoded English strings
- [ ] No hardcoded Arabic strings  
- [ ] No mixed bilingual displays (except data)
- [ ] Component imports `useTranslation`
- [ ] Tested in Arabic mode
- [ ] Tested in English mode
- [ ] RTL layout works correctly
- [ ] LTR layout works correctly
- [ ] No console errors
- [ ] TypeScript compiles without errors

## Expected Outcome

After full implementation:
- **Arabic mode**: 100% Arabic UI, Arabic student names shown
- **English mode**: 100% English UI, English student names shown
- **No mixed displays**: Never show "Arabic / English" labels
- **Consistent experience**: All pages follow same pattern
- **Maintainable**: Easy to add new translations
- **Type-safe**: TypeScript catches missing translations

## Timeline Estimate

- Phase 1 (Add translations): 1 hour
- Phase 2 (High priority - 6 files): 3-4 hours
- Phase 3 (Medium priority - 6 files): 2-3 hours
- Phase 4 (Low priority - remaining files): 4-6 hours
- Phase 5 (Testing & QA): 2-3 hours

**Total**: 12-17 hours of focused work

## Next Steps

1. Add all missing translation keys to `translations.ts`
2. Start with `teacher-dashboard-content.tsx` (most visible)
3. Convert one component completely before moving to next
4. Test thoroughly after each conversion
5. Document any issues or edge cases
6. Repeat until all components are converted

Would you like me to start converting the high-priority components now?
