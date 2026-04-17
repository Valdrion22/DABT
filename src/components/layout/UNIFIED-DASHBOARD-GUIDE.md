# Unified Dashboard Shell - Implementation Guide

## Overview

The `UnifiedDashboardShell` is a single, consistent layout component used by ALL roles (teacher, principal, student affairs, etc.). The shell provides the same structure, design, and mobile experience across all dashboards.

## Key Principle: Role Differentiation

**CRITICAL**: The layout NEVER changes. Only the content changes:

- ✅ Same hero section design
- ✅ Same Quick Actions grid layout
- ✅ Same 2-column layout (desktop) / vertical stack (mobile)
- ✅ Same mobile bottom sheet behavior
- ✅ Same pull-to-refresh
- ✅ Same language toggle

**What changes per role:**
- Button labels and icons
- Available actions
- Data scope (what the user can see)
- Hero metrics content

## Example: Teacher vs Principal

### Teacher Dashboard
```tsx
<UnifiedDashboardShell
  greeting="Good evening, Majed!"
  greetingAr="مساء الخير، ماجد!"
  subtitle="You have 8 classes today"
  subtitleAr="لديك 8 حصص اليوم"
  quickActions={[
    {
      id: 'attendance',
      label: 'Take Attendance',
      labelAr: 'أخذ الحضور',
      icon: QrCode,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => router.push('/attendance'),
    },
    {
      id: 'scanner',
      label: 'Exit Scanner',
      labelAr: 'ماسح الخروج',
      icon: ScanLine,
      color: '#F97316',
      bgColor: '#FFEDD5',
      onClick: () => router.push('/exits'),
    },
    {
      id: 'behavior',
      label: 'Mark Behavior',
      labelAr: 'تسجيل السلوك',
      icon: Flag,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => router.push('/behavior'),
    },
    // ... more teacher actions
  ]}
>
  {/* Teacher-specific content */}
  <TeacherSchedule />
  <TeacherAlerts />
</UnifiedDashboardShell>
```

### Principal Dashboard
```tsx
<UnifiedDashboardShell
  greeting="Good evening, Dr. Fahd!"
  greetingAr="مساء الخير، د. فهد!"
  subtitle="Here's what needs your attention"
  subtitleAr="إليك ما يحتاج انتباهك"
  quickActions={[
    {
      id: 'insights',
      label: 'View Insights',
      labelAr: 'عرض الرؤى',
      icon: Sparkles,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: () => setSection('insights'),
    },
    {
      id: 'investigate',
      label: 'Investigate',
      labelAr: 'التحقيق',
      icon: Search,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
      onClick: () => setSection('explore'),
    },
    {
      id: 'compare',
      label: 'Compare Grades',
      labelAr: 'مقارنة الصفوف',
      icon: ChartColumnBig,
      color: '#10B981',
      bgColor: '#ECFDF5',
      onClick: () => handleCompare(),
    },
    {
      id: 'alerts',
      label: 'Send Alert',
      labelAr: 'إرسال تنبيه',
      icon: Bell,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      onClick: () => handleAlert(),
      badge: 3,
    },
    // ... more principal actions
  ]}
>
  {/* Principal-specific content */}
  <PrincipalOverview />
  <PriorityActions />
</UnifiedDashboardShell>
```

## Quick Actions Design

### Structure
Each quick action card has:
- Icon with colored background
- Primary label
- Optional sub-label
- Optional badge (for notifications)

### Best Practices

1. **Keep labels short** (1-3 words max)
   - ✅ "Take Attendance"
   - ❌ "Take Attendance for Current Class"

2. **Use sub-labels for context**
   ```tsx
   {
     label: 'Attendance',
     labelAr: 'الحضور',
     subLabel: '6 pending',
     subLabelAr: '6 معلقة',
   }
   ```

3. **Use badges for counts**
   ```tsx
   {
     label: 'Alerts',
     labelAr: 'التنبيهات',
     badge: 3, // Shows "3" or "9+" if > 9
   }
   ```

4. **Color consistency**
   - Purple (#7C3AED): Primary actions
   - Blue (#3B82F6): Information/Search
   - Green (#10B981): Success/Positive
   - Orange (#F97316): Warnings/Exits
   - Red (#EF4444): Urgent/Behavior

## Mobile Experience

### Automatic Adaptations

1. **Right Panel → Bottom Sheet**
   - Desktop: Right sidebar (380px wide)
   - Mobile: Swipeable bottom sheet (85vh max height)

2. **Quick Actions Grid**
   - Desktop: 6 columns
   - Tablet: 3 columns
   - Mobile: 2 columns

3. **Hero Section**
   - Desktop: Large text (text-5xl)
   - Mobile: Smaller text (text-2xl)

### Pull to Refresh

Automatically enabled on mobile. Provide `onRefresh` callback:

```tsx
<UnifiedDashboardShell
  onRefresh={async () => {
    await refetchData();
  }}
  // ... other props
>
```

### Bottom Sheet Usage

```tsx
<UnifiedDashboardShell
  rightPanel={
    <div>
      {/* This shows in right sidebar on desktop */}
      <RecentActivity />
      <WeeklySnapshot />
    </div>
  }
  bottomSheet={
    <div>
      {/* Optional: Different content for mobile bottom sheet */}
      {/* If not provided, rightPanel content is used */}
      <MobileOptimizedView />
    </div>
  }
>
```

## Language Support

### RTL/LTR Automatic Handling

The shell automatically:
- Sets `dir="rtl"` or `dir="ltr"` on root element
- Updates `document.documentElement.dir` and `lang`
- Mirrors layout for Arabic
- Uses logical properties (start/end vs left/right)

### Translation Pattern

```tsx
const { language } = useLanguage();

// In JSX
{language === 'ar' ? greetingAr : greeting}

// Or use the t() helper
const { t } = useLanguage();
{t('مرحبا', 'Hello')}
```

## State Persistence

### URL Query Params (Recommended)

Store dashboard state in URL for:
- Deep linking
- Browser back/forward
- Refresh persistence

```tsx
// Example: Principal dashboard
const searchParams = useSearchParams();
const section = searchParams.get('section') || 'overview';
const domain = searchParams.get('domain');
const scope = searchParams.get('scope');

// Update URL when state changes
const updateURL = (newSection: string) => {
  const params = new URLSearchParams(searchParams);
  params.set('section', newSection);
  router.push(`?${params.toString()}`);
};
```

### LocalStorage (Fallback)

For non-critical state:
```tsx
useEffect(() => {
  localStorage.setItem('dashboard_view', currentView);
}, [currentView]);
```

## Accessibility

### Built-in Features

- ✅ Keyboard navigation (Tab, Enter, Space)
- ✅ ARIA labels on all interactive elements
- ✅ Focus visible states
- ✅ Screen reader optimized
- ✅ Reduced motion support
- ✅ High contrast mode support

### Adding Accessible Actions

```tsx
{
  id: 'attendance',
  label: 'Attendance',
  labelAr: 'الحضور',
  icon: QrCode,
  onClick: () => {
    // Announce to screen readers
    announceToScreenReader('Opening attendance scanner');
    router.push('/attendance');
  },
}
```

## Performance Optimization

### Lazy Loading Sections

```tsx
const TeacherSchedule = lazy(() => import('./teacher-schedule'));
const TeacherAlerts = lazy(() => import('./teacher-alerts'));

<UnifiedDashboardShell {...props}>
  <Suspense fallback={<LoadingSpinner />}>
    <TeacherSchedule />
    <TeacherAlerts />
  </Suspense>
</UnifiedDashboardShell>
```

### Memoization

```tsx
const quickActions = useMemo(() => [
  {
    id: 'attendance',
    label: 'Take Attendance',
    // ... expensive computation
  },
], [dependencies]);
```

## Common Patterns

### Loading States

```tsx
<UnifiedDashboardShell
  greeting={isLoading ? 'Loading...' : `Good evening, ${userName}!`}
  quickActions={isLoading ? [] : actions}
>
  {isLoading ? <LoadingSkeleton /> : <Content />}
</UnifiedDashboardShell>
```

### Error States

```tsx
<UnifiedDashboardShell {...props}>
  {error ? (
    <ErrorMessage 
      title="Failed to load dashboard"
      message={error.message}
      onRetry={refetch}
    />
  ) : (
    <Content />
  )}
</UnifiedDashboardShell>
```

### Empty States

```tsx
<UnifiedDashboardShell {...props}>
  {data.length === 0 ? (
    <EmptyState
      icon={Calendar}
      title="No classes today"
      description="Enjoy your day off!"
    />
  ) : (
    <ClassList data={data} />
  )}
</UnifiedDashboardShell>
```

## Testing

### Unit Tests

```tsx
import { render, screen } from '@testing-library/react';
import { UnifiedDashboardShell } from './unified-dashboard-shell';

test('renders quick actions', () => {
  const actions = [
    {
      id: 'test',
      label: 'Test Action',
      labelAr: 'إجراء تجريبي',
      icon: QrCode,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
      onClick: jest.fn(),
    },
  ];

  render(
    <UnifiedDashboardShell
      greeting="Hello"
      greetingAr="مرحبا"
      quickActions={actions}
    >
      <div>Content</div>
    </UnifiedDashboardShell>
  );

  expect(screen.getByText('Test Action')).toBeInTheDocument();
});
```

### E2E Tests

```tsx
test('mobile bottom sheet opens and closes', async () => {
  await page.goto('/dashboard');
  
  // Click bottom sheet trigger
  await page.click('[aria-label="Show details"]');
  
  // Verify sheet is visible
  await expect(page.locator('.bottom-sheet')).toBeVisible();
  
  // Click backdrop to close
  await page.click('.backdrop');
  
  // Verify sheet is hidden
  await expect(page.locator('.bottom-sheet')).not.toBeVisible();
});
```

## Migration Guide

### From Old Dashboard Layout

**Before:**
```tsx
<DashboardLayout>
  <div className="custom-hero">...</div>
  <div className="custom-actions">...</div>
  <div className="custom-content">...</div>
</DashboardLayout>
```

**After:**
```tsx
<UnifiedDashboardShell
  greeting="..."
  greetingAr="..."
  quickActions={[...]}
>
  {/* Just your content, no layout code */}
  <YourContent />
</UnifiedDashboardShell>
```

### Benefits

1. **Consistency**: All dashboards look and feel the same
2. **Maintainability**: Fix once, applies everywhere
3. **Mobile-first**: Automatic responsive behavior
4. **Accessibility**: Built-in WCAG AA compliance
5. **Performance**: Optimized animations and rendering
6. **i18n**: Automatic RTL/LTR support

## Troubleshooting

### Quick Actions Not Showing

Check that each action has all required fields:
```tsx
{
  id: string,           // ✅ Required
  label: string,        // ✅ Required
  labelAr: string,      // ✅ Required
  icon: Component,      // ✅ Required
  color: string,        // ✅ Required
  bgColor: string,      // ✅ Required
  onClick: () => void,  // ✅ Required
  badge?: number,       // ⚪ Optional
  subLabel?: string,    // ⚪ Optional
  subLabelAr?: string,  // ⚪ Optional
}
```

### Bottom Sheet Not Working

Ensure you're providing either `rightPanel` or `bottomSheet`:
```tsx
<UnifiedDashboardShell
  rightPanel={<YourPanel />}  // ✅ This will work
  // OR
  bottomSheet={<YourSheet />} // ✅ This will work
>
```

### Language Not Switching

Make sure `useLanguage` hook is properly initialized:
```tsx
// In your root layout or provider
import { LanguageProvider } from '@/lib/contexts/language-context';

<LanguageProvider>
  <YourApp />
</LanguageProvider>
```

## Support

For questions or issues:
1. Check this guide first
2. Review the component source code
3. Check existing dashboard implementations (teacher, principal)
4. Ask in team chat

---

**Last Updated**: April 9, 2026
**Version**: 2.0.0
**Status**: Production Ready ✅
