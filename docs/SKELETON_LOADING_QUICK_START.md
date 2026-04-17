# Skeleton Loading Quick Start Guide

## 🚀 Quick Implementation

### 1. Server Component Page (Recommended)

```tsx
// src/app/dashboard/students/page.tsx
import { Suspense } from 'react';
import StudentsLoading from './loading';

async function StudentsData() {
  const students = await fetchStudents();
  return <StudentsClient students={students} />;
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<StudentsLoading />}>
      <StudentsData />
    </Suspense>
  );
}
```

```tsx
// src/app/dashboard/students/loading.tsx
import { PageHeaderSkeleton, StudentCardSkeleton } from '@/components/loading/skeletons';

export default function StudentsLoading() {
  return (
    <div className="p-6 space-y-6">
      <PageHeaderSkeleton />
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <StudentCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
```

### 2. Client Component with State

```tsx
'use client';

import { useState, useEffect } from 'react';
import { FadeIn } from '@/components/loading/fade-in';
import { StudentCardSkeleton } from '@/components/loading/skeletons';

export function StudentsClient() {
  const [isLoading, setIsLoading] = useState(true);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchStudents().then(data => {
      setStudents(data);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <StudentCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {students.map((student, index) => (
        <FadeIn key={student.id} delay={index * 0.05}>
          <StudentCard student={student} />
        </FadeIn>
      ))}
    </div>
  );
}
```

## 📦 Available Skeleton Components

### Page Structure
- `PageHeaderSkeleton` - Page title and subtitle
- `SearchBarSkeleton` - Search input with filters
- `DashboardHeroSkeleton` - Hero section with metrics

### Content Blocks
- `StatCardsSkeleton` - Metric cards grid
- `TableSkeleton` - Data table
- `ChartSkeleton` - Chart placeholder
- `LeaderboardSkeleton` - Ranked list

### Item Cards
- `StudentCardSkeleton` - Student profile
- `BehaviorIncidentSkeleton` - Behavior incident
- `ExitRequestSkeleton` - Exit request
- `ScheduleCardSkeleton` - Schedule/timetable
- `ListItemSkeleton` - Generic list item

### Grids
- `AttendanceGridSkeleton` - Attendance marking
- `QuickActionsSkeleton` - Quick action buttons

## 🎨 Usage Examples

### Basic Skeleton
```tsx
import { Skeleton } from '@/components/loading/skeletons';

<Skeleton className="h-4 w-32" />
```

### Card Skeleton
```tsx
<div className="p-4 bg-white rounded-lg">
  <Skeleton className="h-6 w-40 mb-2" />
  <Skeleton className="h-4 w-full mb-1" />
  <Skeleton className="h-4 w-3/4" />
</div>
```

### List Skeleton
```tsx
<div className="space-y-3">
  {Array.from({ length: 5 }).map((_, i) => (
    <div key={i} className="flex items-center gap-3 p-3">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  ))}
</div>
```

### Grid Skeleton
```tsx
<div className="grid grid-cols-3 gap-4">
  {Array.from({ length: 9 }).map((_, i) => (
    <StudentCardSkeleton key={i} />
  ))}
</div>
```

## ✨ Fade-In Animations

### Single Element
```tsx
import { FadeIn } from '@/components/loading/fade-in';

<FadeIn>
  <YourComponent />
</FadeIn>
```

### With Delay
```tsx
<FadeIn delay={0.2}>
  <YourComponent />
</FadeIn>
```

### Staggered List
```tsx
{items.map((item, index) => (
  <FadeIn key={item.id} delay={index * 0.05}>
    <ItemCard item={item} />
  </FadeIn>
))}
```

## 🎯 Common Patterns

### Pattern 1: Page with Header + Grid
```tsx
export default function PageLoading() {
  return (
    <div className="p-6 space-y-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <StudentCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
```

### Pattern 2: Dashboard with Stats + Content
```tsx
export default function DashboardLoading() {
  return (
    <div className="p-6 space-y-6">
      <DashboardHeroSkeleton />
      <StatCardsSkeleton count={4} />
      <div className="grid grid-cols-2 gap-6">
        <ChartSkeleton />
        <LeaderboardSkeleton />
      </div>
    </div>
  );
}
```

### Pattern 3: Table Page
```tsx
export default function TablePageLoading() {
  return (
    <div className="p-6 space-y-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      <TableSkeleton rows={10} columns={5} />
    </div>
  );
}
```

### Pattern 4: Progressive Loading
```tsx
'use client';

export function ProgressiveComponent() {
  const [phase, setPhase] = useState(0);

  return (
    <div className="space-y-6">
      {/* Phase 1: Header (instant) */}
      {phase < 1 ? <PageHeaderSkeleton /> : (
        <FadeIn><Header /></FadeIn>
      )}

      {/* Phase 2: Stats (300ms) */}
      {phase < 2 ? <StatCardsSkeleton /> : (
        <FadeIn delay={0.1}><Stats /></FadeIn>
      )}

      {/* Phase 3: Content (500ms) */}
      {phase < 3 ? <ContentSkeleton /> : (
        <FadeIn delay={0.2}><Content /></FadeIn>
      )}
    </div>
  );
}
```

## ⚡ Performance Tips

### 1. Use Exact Dimensions
```tsx
// ❌ Bad - causes layout shift
<Skeleton className="w-full h-auto" />

// ✅ Good - prevents layout shift
<Skeleton className="w-full h-64" />
```

### 2. Match Final Layout
```tsx
// ❌ Bad - doesn't match final layout
<div className="space-y-4">
  <Skeleton className="h-20 w-full" />
  <Skeleton className="h-20 w-full" />
</div>

// ✅ Good - matches final layout exactly
<div className="space-y-4">
  {Array.from({ length: 5 }).map((_, i) => (
    <div key={i} className="flex items-center gap-3 p-4">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  ))}
</div>
```

### 3. Realistic Item Count
```tsx
// Show realistic number of items
{Array.from({ length: 12 }).map((_, i) => (
  <StudentCardSkeleton key={i} />
))}
```

### 4. Stagger Delays
```tsx
// Small delays for smooth appearance
{items.map((item, index) => (
  <FadeIn key={item.id} delay={index * 0.05}>
    <ItemCard item={item} />
  </FadeIn>
))}
```

## 🔧 Customization

### Custom Skeleton
```tsx
<div className="p-4 bg-white rounded-lg">
  <Skeleton className="h-6 w-40 mb-3" />
  <Skeleton className="h-4 w-full mb-2" />
  <Skeleton className="h-4 w-3/4 mb-4" />
  <div className="flex gap-2">
    <Skeleton className="h-10 flex-1 rounded-lg" />
    <Skeleton className="h-10 flex-1 rounded-lg" />
  </div>
</div>
```

### Custom Animation
```tsx
<FadeIn duration={0.5} delay={0.2}>
  <YourComponent />
</FadeIn>
```

## 📱 Responsive Skeletons

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {Array.from({ length: 12 }).map((_, i) => (
    <StudentCardSkeleton key={i} />
  ))}
</div>
```

## ♿ Accessibility

```tsx
<div role="status" aria-live="polite" aria-label="Loading content">
  <PageHeaderSkeleton />
  <StudentCardSkeleton />
</div>
```

## 🐛 Troubleshooting

### Layout Shift Issues
- Ensure skeleton dimensions match final content exactly
- Use fixed heights where possible
- Test on different screen sizes

### Animation Performance
- Reduce number of simultaneous animations
- Use smaller delay increments
- Test on lower-end devices

### Skeleton Not Showing
- Check Suspense boundary is in place
- Verify loading.tsx is in correct directory
- Ensure component is async (for server components)

## 📚 More Examples

See `src/components/loading/examples-progressive.tsx` for complete working examples of:
- Simple progressive loading
- Multi-phase loading
- Staggered lists
- Search with progressive results
- Table with progressive rows
- Dashboard with independent sections

## 🎓 Best Practices

1. ✅ Always use skeletons instead of spinners
2. ✅ Match skeleton layout to final content exactly
3. ✅ Use FadeIn for smooth content reveal
4. ✅ Stagger animations for lists (50ms delay)
5. ✅ Load critical content first (header → stats → content)
6. ✅ Test on slow connections
7. ✅ Ensure accessibility with ARIA labels
8. ✅ Use realistic item counts in skeletons

## 🚫 Anti-Patterns

1. ❌ Using generic spinners
2. ❌ Showing blank white screens
3. ❌ Mismatched skeleton layouts
4. ❌ Abrupt content appearance (no fade-in)
5. ❌ Too many simultaneous animations
6. ❌ Layout shift when content loads
7. ❌ Unrealistic skeleton counts (showing 100 items)
8. ❌ Missing loading states

## 📖 Related Documentation

- [Full Documentation](./SKELETON_LOADING_SYSTEM.md)
- [Next.js Loading UI](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming)
- [React Suspense](https://react.dev/reference/react/Suspense)
