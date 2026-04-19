# 🚀 Skeleton Loading - Quick Reference Card

## 📦 Import

```tsx
import { 
  Skeleton,
  DashboardHeroSkeleton,
  QuickActionsSkeleton,
  StatCardsSkeleton,
  StudentCardSkeleton,
  BehaviorIncidentSkeleton,
  ScheduleCardSkeleton,
  ExitRequestSkeleton,
  LeaderboardSkeleton,
  ChartSkeleton,
  TableSkeleton,
  PageHeaderSkeleton,
  SearchBarSkeleton,
  AttendanceGridSkeleton,
  ListItemSkeleton,
  IncidentListSkeleton,
  StatCardSkeleton
} from '@/components/loading/skeletons';
```

## 🎨 Animation Variants

| Variant | Use Case | Example |
|---------|----------|---------|
| `shimmer` | Text, labels | `<Skeleton variant="shimmer" />` |
| `pulse` | Avatars, icons | `<Skeleton variant="pulse" />` |
| `wave` | Content blocks | `<Skeleton variant="wave" />` |
| `default` | Static skeleton | `<Skeleton variant="default" />` |

## ⏱️ Timing Cheat Sheet

```tsx
// Single item
<Skeleton className="h-10 w-32" variant="shimmer" />

// With delay
<Skeleton className="h-10 w-32" variant="shimmer" delay={100} />

// Staggered list (50-60ms for cards)
{items.map((_, i) => (
  <div 
    className="animate-slideUp"
    style={{ animationDelay: `${i * 60}ms` }}
  >
    <CardSkeleton />
  </div>
))}

// Staggered list (60-70ms for list items)
{items.map((_, i) => (
  <div 
    className="animate-slideUp"
    style={{ animationDelay: `${i * 70}ms` }}
  >
    <ListItemSkeleton />
  </div>
))}

// Staggered sections (80-100ms)
<div className="animate-slideUp" style={{ animationDelay: '100ms' }}>
  <Section1 />
</div>
<div className="animate-slideUp" style={{ animationDelay: '200ms' }}>
  <Section2 />
</div>
```

## 🎯 Common Patterns

### Dashboard Page
```tsx
export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <DashboardHeroSkeleton />
      <QuickActionsSkeleton />
      <StatCardsSkeleton count={4} />
    </div>
  );
}
```

### List Page
```tsx
export default function ListLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div 
            key={i}
            className="animate-slideUp"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <StudentCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Table Page
```tsx
export default function TableLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      <TableSkeleton rows={10} columns={6} />
    </div>
  );
}
```

### Custom Card
```tsx
function CustomCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm animate-slideUp">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <Skeleton className="w-14 h-14 rounded-xl" variant="pulse" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-36" variant="shimmer" delay={50} />
          <Skeleton className="h-4 w-28" variant="shimmer" delay={100} />
        </div>
      </div>
      
      {/* Content */}
      <div className="space-y-3 mb-4">
        <Skeleton className="h-4 w-full" variant="wave" delay={150} />
        <Skeleton className="h-4 w-4/5" variant="wave" delay={200} />
      </div>
      
      {/* Actions */}
      <div className="flex gap-2">
        <Skeleton className="flex-1 h-10 rounded-xl" variant="shimmer" delay={250} />
        <Skeleton className="flex-1 h-10 rounded-xl" variant="shimmer" delay={300} />
      </div>
    </div>
  );
}
```

## 🎨 Color Classes

### Light Mode
```tsx
className="bg-slate-200/60"  // Base
className="bg-slate-100/40"  // Via
className="bg-white/60"      // Shimmer
className="bg-slate-300/40"  // Wave
```

### Dark Mode
```tsx
className="bg-slate-700"     // Base
className="bg-slate-600"     // Shimmer
className="bg-blue-500/50"   // Accent
```

## 📏 Size Classes

```tsx
// Heights
className="h-3"   // Small text
className="h-4"   // Regular text
className="h-5"   // Large text
className="h-6"   // Heading
className="h-10"  // Button
className="h-12"  // Large button
className="h-14"  // Avatar small
className="h-16"  // Avatar large

// Widths
className="w-20"  // Short
className="w-32"  // Medium
className="w-48"  // Long
className="w-full" // Full width
className="w-1/2" // Half
className="w-3/4" // Three quarters
```

## 🎯 Border Radius

```tsx
className="rounded"      // Small (4px)
className="rounded-lg"   // Medium (8px)
className="rounded-xl"   // Large (12px)
className="rounded-2xl"  // Extra large (16px)
className="rounded-full" // Circle/pill
```

## ⚡ Performance Tips

1. **Use CSS-only animations** (already done)
2. **Limit stagger to 50-80ms** for best perception
3. **Don't animate more than 20 items** at once
4. **Use `will-change` sparingly** (not needed with our setup)
5. **Respect `prefers-reduced-motion`** (already handled)

## 🎨 Variant Selection Guide

```
Content Type          → Variant
─────────────────────────────────
Text (title, label)   → shimmer
Avatar, icon, badge   → pulse
Description, details  → wave
Static placeholder    → default
```

## 📱 Responsive Grid

```tsx
// Mobile-first responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
  {items.map((_, i) => (
    <div 
      key={i}
      className="animate-slideUp"
      style={{ animationDelay: `${i * 60}ms` }}
    >
      <CardSkeleton />
    </div>
  ))}
</div>
```

## 🔧 Debugging

```tsx
// Add border to see skeleton boundaries
<Skeleton className="h-10 w-32 border border-red-500" />

// Slow down animation for testing
<Skeleton 
  className="h-10 w-32" 
  style={{ animationDuration: '10s' }} 
/>

// Disable animation temporarily
<Skeleton className="h-10 w-32" variant="default" />
```

## ✅ Checklist

When creating a new loading page:

- [ ] Import skeleton components
- [ ] Add page container with `min-h-screen bg-slate-50 p-6`
- [ ] Use `PageHeaderSkeleton` for page title
- [ ] Use `SearchBarSkeleton` if page has search
- [ ] Wrap list items with `animate-slideUp` and stagger
- [ ] Use appropriate skeleton variant for content type
- [ ] Test with slow 3G network throttling
- [ ] Verify reduced motion support
- [ ] Check responsive behavior
- [ ] Ensure no TypeScript errors

## 🎯 Common Mistakes

❌ **Don't**:
```tsx
// Too many variants in one component
<Skeleton variant="shimmer" />
<Skeleton variant="pulse" />
<Skeleton variant="wave" />
<Skeleton variant="shimmer" />

// Delay too large
style={{ animationDelay: '500ms' }}

// No stagger on lists
{items.map((_, i) => <CardSkeleton key={i} />)}
```

✅ **Do**:
```tsx
// Consistent variants
<Skeleton variant="shimmer" />
<Skeleton variant="shimmer" delay={50} />
<Skeleton variant="shimmer" delay={100} />

// Reasonable delays
style={{ animationDelay: '60ms' }}

// Stagger lists
{items.map((_, i) => (
  <div 
    key={i}
    className="animate-slideUp"
    style={{ animationDelay: `${i * 60}ms` }}
  >
    <CardSkeleton />
  </div>
))}
```

## 📚 Resources

- Full Guide: `docs/SKELETON_LOADING_REDESIGN.md`
- Visual Guide: `docs/SKELETON_VISUAL_GUIDE.md`
- Summary: `docs/LOADING_STATES_SUMMARY.md`
- This Card: `docs/SKELETON_QUICK_REFERENCE.md`

---

**Pro Tip**: When in doubt, use `shimmer` for text and `pulse` for icons! 🎨

