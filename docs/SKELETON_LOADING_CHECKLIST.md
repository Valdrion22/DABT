# Skeleton Loading Implementation Checklist

Use this checklist when adding skeleton loading to a new page or updating an existing one.

## 📋 Pre-Implementation

- [ ] Identify page type (server component vs client component)
- [ ] List all sections that need loading states
- [ ] Determine loading priority (what loads first, second, etc.)
- [ ] Check if existing skeleton components can be reused
- [ ] Plan animation timing and delays

## 🏗️ Implementation Steps

### For Server Components (Recommended)

- [ ] Create `loading.tsx` file in page directory
- [ ] Import appropriate skeleton components
- [ ] Match skeleton layout to final page structure
- [ ] Add Suspense boundary in `page.tsx`
- [ ] Wrap data fetching in separate async component
- [ ] Test loading state appears correctly

### For Client Components

- [ ] Add loading state (`useState`)
- [ ] Create skeleton JSX for loading state
- [ ] Import `FadeIn` component
- [ ] Wrap loaded content in `FadeIn`
- [ ] Add staggered delays for lists
- [ ] Test loading → loaded transition

## 🎨 Skeleton Design

- [ ] Use exact dimensions (no `auto` heights)
- [ ] Match padding and margins
- [ ] Include all structural elements (avatars, icons, etc.)
- [ ] Use appropriate border radius
- [ ] Match grid/flex layouts exactly
- [ ] Show realistic number of items

## ✨ Animations

- [ ] Import `FadeIn` component
- [ ] Wrap main sections in `FadeIn`
- [ ] Add appropriate delays (0.1s increments)
- [ ] Stagger list items (0.05s increments)
- [ ] Test animation smoothness
- [ ] Verify no animation conflicts

## 🧪 Testing

### Visual Testing
- [ ] Loading state appears instantly
- [ ] No blank white screens
- [ ] No layout shift when content loads
- [ ] Skeleton matches final layout
- [ ] Animations are smooth (60fps)
- [ ] Works on mobile devices
- [ ] Works on tablet devices
- [ ] Works on desktop

### Performance Testing
- [ ] Test on slow 3G connection
- [ ] Test on fast connection
- [ ] Verify no console errors
- [ ] Check bundle size impact
- [ ] Measure Time to Interactive (TTI)
- [ ] Measure Largest Contentful Paint (LCP)

### Accessibility Testing
- [ ] Screen reader announces loading state
- [ ] Keyboard navigation works
- [ ] Focus management is correct
- [ ] ARIA labels are present
- [ ] Reduced motion preference respected

## 📱 Responsive Design

- [ ] Test on mobile (320px - 767px)
- [ ] Test on tablet (768px - 1023px)
- [ ] Test on desktop (1024px+)
- [ ] Test on large screens (1920px+)
- [ ] Verify grid columns adjust correctly
- [ ] Check spacing on all breakpoints

## ♿ Accessibility

- [ ] Add `role="status"` to loading container
- [ ] Add `aria-live="polite"` for dynamic updates
- [ ] Add `aria-label` describing loading state
- [ ] Test with screen reader (NVDA/JAWS/VoiceOver)
- [ ] Ensure keyboard navigation works
- [ ] Add reduced motion support

```tsx
@media (prefers-reduced-motion: reduce) {
  .animate-shimmer {
    animation: none;
  }
}
```

## 🔍 Code Review Checklist

### Structure
- [ ] Loading file is in correct directory
- [ ] Imports are organized
- [ ] No unused imports
- [ ] Consistent naming conventions
- [ ] Proper TypeScript types

### Performance
- [ ] No unnecessary re-renders
- [ ] Skeleton components are lightweight
- [ ] Animations use CSS (not JS)
- [ ] No memory leaks
- [ ] Proper cleanup in useEffect

### Best Practices
- [ ] No hardcoded values (use design tokens)
- [ ] Reusable skeleton components used
- [ ] Consistent animation timing
- [ ] Proper error boundaries
- [ ] Loading states for all async operations

## 📊 Metrics to Track

- [ ] Time to First Byte (TTFB)
- [ ] First Contentful Paint (FCP)
- [ ] Largest Contentful Paint (LCP)
- [ ] Time to Interactive (TTI)
- [ ] Cumulative Layout Shift (CLS)
- [ ] User perception of speed (surveys)

## 🐛 Common Issues & Solutions

### Issue: Layout Shift
- [ ] Verify skeleton dimensions match content
- [ ] Use fixed heights where possible
- [ ] Test with different content lengths

### Issue: Slow Animation
- [ ] Reduce number of simultaneous animations
- [ ] Use smaller delay increments
- [ ] Check for performance bottlenecks

### Issue: Skeleton Not Showing
- [ ] Verify Suspense boundary exists
- [ ] Check loading.tsx location
- [ ] Ensure async component is used
- [ ] Check for errors in console

### Issue: Abrupt Content Appearance
- [ ] Add FadeIn wrapper
- [ ] Check animation duration
- [ ] Verify delay timing

## 📝 Documentation

- [ ] Add comments explaining complex logic
- [ ] Document custom skeleton components
- [ ] Update component documentation
- [ ] Add usage examples
- [ ] Document animation timing decisions

## 🚀 Deployment Checklist

- [ ] All tests passing
- [ ] No console errors
- [ ] No console warnings
- [ ] Lighthouse score > 90
- [ ] Accessibility score > 90
- [ ] Performance budget met
- [ ] Cross-browser testing complete
- [ ] Mobile testing complete

## 📚 Example Implementation

```tsx
// ✅ Complete Example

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

// src/app/dashboard/students/loading.tsx
import {
  PageHeaderSkeleton,
  SearchBarSkeleton,
  StudentCardSkeleton,
} from '@/components/loading/skeletons';

export default function StudentsLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6" role="status" aria-label="Loading students">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <StudentCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

// src/app/dashboard/students/students-client.tsx
'use client';

import { FadeIn } from '@/components/loading/fade-in';

export function StudentsClient({ students }) {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <FadeIn>
        <PageHeader />
      </FadeIn>
      
      <FadeIn delay={0.1}>
        <SearchBar />
      </FadeIn>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {students.map((student, index) => (
          <FadeIn key={student.id} delay={0.15 + index * 0.02}>
            <StudentCard student={student} />
          </FadeIn>
        ))}
      </div>
    </div>
  );
}
```

## 🎯 Success Criteria

Your implementation is complete when:

- ✅ No spinners anywhere in the app
- ✅ All pages have skeleton loading states
- ✅ Skeletons match final layout exactly
- ✅ No layout shift when content loads
- ✅ Smooth fade-in animations
- ✅ Works on all devices and browsers
- ✅ Accessible to screen readers
- ✅ Performance metrics are good
- ✅ User feedback is positive
- ✅ Code review approved

## 📞 Need Help?

- Review [Full Documentation](./SKELETON_LOADING_SYSTEM.md)
- Check [Quick Start Guide](./SKELETON_LOADING_QUICK_START.md)
- See [Examples](../src/components/loading/examples-progressive.tsx)
- Ask team for code review

---

**Remember:** The goal is to create a fast, smooth, professional experience that feels instant and alive. Every loading state should feel intentional and polished, never blank or broken.
