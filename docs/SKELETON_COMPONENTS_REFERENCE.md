# Skeleton Components Reference Guide

## 📦 Component Hierarchy

```
src/components/loading/
├── skeletons.tsx          # All skeleton components
├── fade-in.tsx            # Animation components
├── skeleton.tsx           # Legacy skeleton (kept for compatibility)
├── spinner.tsx            # Legacy spinner (deprecated)
├── empty-state.tsx        # Empty state component
├── examples-progressive.tsx # Working examples
└── index.ts               # Exports
```

## 🎨 Component Catalog

### Base Component

#### `<Skeleton />`
Basic skeleton with shimmer animation.

```tsx
import { Skeleton } from '@/components/loading/skeletons';

<Skeleton className="h-4 w-32" />
```

**Props:**
- `className` - Tailwind classes for size and shape

**Use for:**
- Custom skeleton layouts
- Building new skeleton components

---

## 📄 Page-Level Skeletons

### `<PageHeaderSkeleton />`
Page title and subtitle placeholder.

```tsx
<PageHeaderSkeleton />
```

**Renders:**
```
┌─────────────────────────┐
│ ████████████            │ Title (h-8 w-48)
│ ████████████████████    │ Subtitle (h-4 w-96)
└─────────────────────────┘
```

**Use for:**
- Page headers
- Section titles

---

### `<SearchBarSkeleton />`
Search input with filter button.

```tsx
<SearchBarSkeleton />
```

**Renders:**
```
┌──────────────────────────────────┬─────────┐
│ Search input...                  │ Filter  │
└──────────────────────────────────┴─────────┘
```

**Use for:**
- Search bars
- Filter inputs

---

### `<DashboardHeroSkeleton />`
Hero section with metrics grid.

```tsx
<DashboardHeroSkeleton />
```

**Renders:**
```
┌─────────────────────────────────────────────┐
│ ████████████                                │ Title
│ ████████████████████                        │ Subtitle
│                                             │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│ │ Stat │ │ Stat │ │ Stat │ │ Stat │       │
│ └──────┘ └──────┘ └──────┘ └──────┘       │
└─────────────────────────────────────────────┘
```

**Use for:**
- Dashboard hero sections
- Page banners with metrics

---

### `<QuickActionsSkeleton />`
Grid of quick action buttons.

```tsx
<QuickActionsSkeleton />
```

**Renders:**
```
┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐
│ 🔲 │ │ 🔲 │ │ 🔲 │ │ 🔲 │ │ 🔲 │ │ 🔲 │
│ ██ │ │ ██ │ │ ██ │ │ ██ │ │ ██ │ │ ██ │
└────┘ └────┘ └────┘ └────┘ └────┘ └────┘
```

**Use for:**
- Quick action grids
- Icon button rows

---

## 📊 Content Skeletons

### `<StatCardsSkeleton />`
Grid of metric cards.

```tsx
<StatCardsSkeleton count={4} />
```

**Props:**
- `count` - Number of cards (default: 4)

**Renders:**
```
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ ████     │ │ ████     │ │ ████     │ │ ████     │
│ ██████   │ │ ██████   │ │ ██████   │ │ ██████   │
│ ████████ │ │ ████████ │ │ ████████ │ │ ████████ │
└──────────┘ └──────────┘ └──────────┘ └──────────┘
```

**Use for:**
- Metric cards
- Stat grids
- KPI displays

---

### `<TableSkeleton />`
Data table with rows and columns.

```tsx
<TableSkeleton rows={10} columns={5} />
```

**Props:**
- `rows` - Number of rows (default: 5)
- `columns` - Number of columns (default: 4)

**Renders:**
```
┌────────┬────────┬────────┬────────┬────────┐
│ Header │ Header │ Header │ Header │ Header │
├────────┼────────┼────────┼────────┼────────┤
│ ████   │ ████   │ ████   │ ████   │ ████   │
│ ████   │ ████   │ ████   │ ████   │ ████   │
│ ████   │ ████   │ ████   │ ████   │ ████   │
└────────┴────────┴────────┴────────┴────────┘
```

**Use for:**
- Data tables
- List views
- Grid layouts

---

### `<ChartSkeleton />`
Chart or graph placeholder.

```tsx
<ChartSkeleton />
```

**Renders:**
```
┌─────────────────────────────────┐
│ ████████                        │ Title
│                                 │
│     ▄▄▄                         │
│    ▄   ▄▄▄                      │
│   ▄       ▄▄▄                   │
│  ▄           ▄▄▄                │
│ ▄               ▄▄▄             │
└─────────────────────────────────┘
```

**Use for:**
- Charts
- Graphs
- Analytics visualizations

---

### `<LeaderboardSkeleton />`
Ranked list with avatars and scores.

```tsx
<LeaderboardSkeleton />
```

**Renders:**
```
┌─────────────────────────────────────┐
│ 🔢 👤 ████████████        ████      │
│ 🔢 👤 ████████████        ████      │
│ 🔢 👤 ████████████        ████      │
│ 🔢 👤 ████████████        ████      │
│ 🔢 👤 ████████████        ████      │
└─────────────────────────────────────┘
```

**Use for:**
- Leaderboards
- Ranked lists
- Top performers

---

## 🎴 Item Skeletons

### `<StudentCardSkeleton />`
Student profile card.

```tsx
<StudentCardSkeleton />
```

**Renders:**
```
┌─────────────────────────┐
│ 👤  ████████            │
│     ██████              │
│                         │
│ ████████████████        │
│ ██████████              │
└─────────────────────────┘
```

**Use for:**
- Student cards
- User profiles
- Contact cards

---

### `<BehaviorIncidentSkeleton />`
Behavior incident card.

```tsx
<BehaviorIncidentSkeleton />
```

**Renders:**
```
┌─────────────────────────────────┐
│ 👤 ████████████        🏷️       │
│    ██████                       │
│                                 │
│ ████████████████████            │
│ ██████████                      │
└─────────────────────────────────┘
```

**Use for:**
- Behavior incidents
- Event cards
- Activity items

---

### `<ExitRequestSkeleton />`
Exit request card with actions.

```tsx
<ExitRequestSkeleton />
```

**Renders:**
```
┌─────────────────────────────────┐
│ 👤 ████████████        🏷️       │
│    ██████                       │
│                                 │
│ ████████████████████            │
│ ██████████                      │
│                                 │
│ ┌──────────┐ ┌──────────┐      │
│ │ Approve  │ │ Reject   │      │
│ └──────────┘ └──────────┘      │
└─────────────────────────────────┘
```

**Use for:**
- Exit requests
- Approval cards
- Action items

---

### `<ScheduleCardSkeleton />`
Schedule or timetable card.

```tsx
<ScheduleCardSkeleton />
```

**Renders:**
```
┌─────────────────────────────────┐
│ ████████████        ██████      │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ 🕐 ████████  ████████       │ │
│ │ 🕐 ████████  ████████       │ │
│ │ 🕐 ████████  ████████       │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

**Use for:**
- Schedules
- Timetables
- Calendar events

---

### `<ListItemSkeleton />`
Generic list item.

```tsx
<ListItemSkeleton />
```

**Renders:**
```
┌─────────────────────────────────┐
│ 👤 ████████████        ████     │
│    ██████                       │
└─────────────────────────────────┘
```

**Use for:**
- Generic lists
- Simple items
- Menu items

---

## 🎯 Grid Skeletons

### `<AttendanceGridSkeleton />`
Attendance marking grid.

```tsx
<AttendanceGridSkeleton />
```

**Renders:**
```
┌──────────┐ ┌──────────┐ ┌──────────┐
│ 👤 ████  │ │ 👤 ████  │ │ 👤 ████  │
│    ████  │ │    ████  │ │    ████  │
│ ┌──┐ ┌──┐│ │ ┌──┐ ┌──┐│ │ ┌──┐ ┌──┐│
│ │✓ │ │✗ ││ │ │✓ │ │✗ ││ │ │✓ │ │✗ ││
│ └──┘ └──┘│ │ └──┘ └──┘│ │ └──┘ └──┘│
└──────────┘ └──────────┘ └──────────┘
```

**Use for:**
- Attendance grids
- Selection grids
- Action grids

---

## ✨ Animation Components

### `<FadeIn />`
Smooth fade-in with slide-up effect.

```tsx
import { FadeIn } from '@/components/loading/fade-in';

<FadeIn delay={0.1} duration={0.3}>
  <YourComponent />
</FadeIn>
```

**Props:**
- `delay` - Delay before animation starts (seconds)
- `duration` - Animation duration (seconds)
- `className` - Additional CSS classes

**Use for:**
- Content reveal
- Page sections
- Individual items

---

### `<StaggeredFadeIn />`
Staggered animations for lists.

```tsx
import { StaggeredFadeIn } from '@/components/loading/fade-in';

<StaggeredFadeIn staggerDelay={0.05}>
  {items.map(item => (
    <ItemComponent key={item.id} item={item} />
  ))}
</StaggeredFadeIn>
```

**Props:**
- `staggerDelay` - Delay between items (seconds)

**Use for:**
- List animations
- Grid animations
- Sequential reveals

---

## 🎨 Usage Patterns

### Pattern 1: Simple Page
```tsx
<div className="p-6 space-y-6">
  <PageHeaderSkeleton />
  <SearchBarSkeleton />
  <StatCardsSkeleton count={4} />
</div>
```

### Pattern 2: Card Grid
```tsx
<div className="grid grid-cols-3 gap-4">
  {Array.from({ length: 12 }).map((_, i) => (
    <StudentCardSkeleton key={i} />
  ))}
</div>
```

### Pattern 3: Dashboard
```tsx
<div className="space-y-6">
  <DashboardHeroSkeleton />
  <QuickActionsSkeleton />
  <div className="grid grid-cols-2 gap-6">
    <ChartSkeleton />
    <LeaderboardSkeleton />
  </div>
</div>
```

### Pattern 4: Table Page
```tsx
<div className="space-y-6">
  <PageHeaderSkeleton />
  <SearchBarSkeleton />
  <TableSkeleton rows={10} columns={5} />
</div>
```

### Pattern 5: List with Items
```tsx
<div className="space-y-4">
  <PageHeaderSkeleton />
  {Array.from({ length: 8 }).map((_, i) => (
    <ListItemSkeleton key={i} />
  ))}
</div>
```

---

## 🎯 Quick Reference

| Component | Use Case | Props |
|-----------|----------|-------|
| `Skeleton` | Custom layouts | `className` |
| `PageHeaderSkeleton` | Page titles | - |
| `SearchBarSkeleton` | Search inputs | - |
| `DashboardHeroSkeleton` | Hero sections | - |
| `QuickActionsSkeleton` | Action buttons | - |
| `StatCardsSkeleton` | Metric cards | `count` |
| `TableSkeleton` | Data tables | `rows`, `columns` |
| `ChartSkeleton` | Charts/graphs | - |
| `LeaderboardSkeleton` | Ranked lists | - |
| `StudentCardSkeleton` | Student cards | - |
| `BehaviorIncidentSkeleton` | Incident cards | - |
| `ExitRequestSkeleton` | Exit requests | - |
| `ScheduleCardSkeleton` | Schedules | - |
| `ListItemSkeleton` | List items | - |
| `AttendanceGridSkeleton` | Attendance grids | - |
| `FadeIn` | Content reveal | `delay`, `duration` |
| `StaggeredFadeIn` | List animations | `staggerDelay` |

---

## 📚 Related Documentation

- [Full System Documentation](./SKELETON_LOADING_SYSTEM.md)
- [Quick Start Guide](./SKELETON_LOADING_QUICK_START.md)
- [Implementation Checklist](./SKELETON_LOADING_CHECKLIST.md)
- [Before/After Examples](./BEFORE_AFTER_SKELETON_LOADING.md)
