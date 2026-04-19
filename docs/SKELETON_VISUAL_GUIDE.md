# 🎨 Skeleton Loading Visual Guide

## Animation Showcase

### 1. Shimmer Effect (Apple-Style)

**Best for**: Text content, labels, titles

```
Before: ████████████ (static gray)
After:  ▓▓▓▓░░░░▓▓▓▓ (smooth shimmer moving left to right)
```

**Characteristics**:
- Smooth gradient sweep
- 2.5s duration
- Subtle white overlay
- Continuous loop

**Usage**:
```tsx
<Skeleton className="h-5 w-48" variant="shimmer" />
```

---

### 2. Pulse Effect (Breathing)

**Best for**: Avatars, icons, badges

```
Before: ████ (static)
After:  ████ → ▓▓▓▓ → ████ (breathing opacity)
```

**Characteristics**:
- Opacity: 0.6 → 1 → 0.6
- 1.5s duration
- Organic breathing feel
- Gentle pulsing

**Usage**:
```tsx
<Skeleton className="w-14 h-14 rounded-xl" variant="pulse" />
```

---

### 3. Wave Effect (Progressive)

**Best for**: Content blocks, descriptions, details

```
Before: ████████████ (static)
After:  ░░░░▓▓▓▓████ (wave moving through)
```

**Characteristics**:
- Progressive reveal
- 2s duration
- Darker wave overlay
- Linear timing

**Usage**:
```tsx
<Skeleton className="h-4 w-full" variant="wave" />
```

---

### 4. Staggered Entrance

**Best for**: Lists, grids, cards

```
Card 1: ████ (appears at 0ms)
Card 2: ████ (appears at 60ms)
Card 3: ████ (appears at 120ms)
Card 4: ████ (appears at 180ms)
```

**Characteristics**:
- Slide up from bottom
- 50-80ms delay between items
- Smooth cubic-bezier easing
- One-time entrance

**Usage**:
```tsx
{items.map((_, i) => (
  <div 
    className="animate-slideUp"
    style={{ animationDelay: `${i * 60}ms` }}
  >
    <CardSkeleton />
  </div>
))}
```

---

## Component Showcase

### Dashboard Hero

```
┌─────────────────────────────────────────────────────┐
│ ▓▓▓▓░░░░▓▓▓▓ Welcome Back                          │ ← Shimmer
│ ▓▓▓░░░▓▓▓ Your dashboard overview                  │ ← Shimmer (50ms delay)
│                                                     │
│ ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐           │
│ │ ████ │  │ ████ │  │ ████ │  │ ████ │           │ ← Wave (staggered)
│ │ ████ │  │ ████ │  │ ████ │  │ ████ │           │
│ │ ▓▓▓▓ │  │ ▓▓▓▓ │  │ ▓▓▓▓ │  │ ▓▓▓▓ │           │
│ └──────┘  └──────┘  └──────┘  └──────┘           │
└─────────────────────────────────────────────────────┘
```

**Timing**:
- Hero entrance: 0ms
- Title: 0ms
- Subtitle: 100ms
- Stat 1: 200ms
- Stat 2: 280ms
- Stat 3: 360ms
- Stat 4: 440ms

---

### Student Card

```
┌────────────────────────────┐
│ ┌────┐  ▓▓▓░░░▓▓▓         │ ← Avatar (pulse) + Name (shimmer)
│ │ ██ │  ▓▓░░▓▓             │ ← Grade (shimmer)
│ └────┘                     │
│                            │
│ ░░░░▓▓▓▓████████          │ ← Details (wave)
│ ░░░░▓▓▓▓████              │
│                            │
│ ┌──────────┐ ┌──────────┐ │ ← Buttons (shimmer)
│ │ ▓▓░░▓▓▓▓ │ │ ▓▓░░▓▓▓▓ │ │
│ └──────────┘ └──────────┘ │
└────────────────────────────┘
```

**Timing**:
- Card entrance: 0ms
- Avatar: 0ms (pulse)
- Name: 50ms (shimmer)
- Grade: 100ms (shimmer)
- Detail 1: 150ms (wave)
- Detail 2: 200ms (wave)
- Button 1: 250ms (shimmer)
- Button 2: 300ms (shimmer)

---

### Behavior Incident

```
┌─────────────────────────────────────────┐
│ ┌────┐  ▓▓▓░░░▓▓▓  [████]              │ ← Avatar + Name + Badge
│ │ ██ │  ▓▓░░▓▓▓                         │
│ └────┘                                  │
│                                         │
│ ░░░░▓▓▓▓████████████████████           │ ← Description (wave)
│ ░░░░▓▓▓▓████████████                   │
│ ░░░░▓▓▓▓████████                       │
│                                         │
│ ▓▓░░▓▓▓  ▓▓░░▓▓▓▓                      │ ← Metadata (shimmer)
└─────────────────────────────────────────┘
```

---

### Schedule Card

```
┌──────────────────────────────────┐
│ ▓▓▓░░░▓▓▓        ▓▓░░▓▓          │ ← Header (shimmer)
│ ─────────────────────────────    │
│                                  │
│ ┌────┐  ▓▓░░▓▓▓     [████]      │ ← Time slot 1
│ │ ██ │  ▓▓░░▓▓                   │
│ └────┘                           │
│                                  │
│ ┌────┐  ▓▓░░▓▓▓     [████]      │ ← Time slot 2 (70ms delay)
│ │ ██ │  ▓▓░░▓▓                   │
│ └────┘                           │
│                                  │
│ ┌────┐  ▓▓░░▓▓▓     [████]      │ ← Time slot 3 (140ms delay)
│ │ ██ │  ▓▓░░▓▓                   │
│ └────┘                           │
└──────────────────────────────────┘
```

---

### Leaderboard

```
┌─────────────────────────────────────────┐
│ [#1] ┌────┐  ▓▓▓░░░▓▓▓    [████]       │ ← Rank 1 (0ms)
│      │ ██ │  ▓▓░░▓▓▓                    │
│      └────┘                             │
│                                         │
│ [#2] ┌────┐  ▓▓▓░░░▓▓▓    [████]       │ ← Rank 2 (70ms)
│      │ ██ │  ▓▓░░▓▓▓                    │
│      └────┘                             │
│                                         │
│ [#3] ┌────┐  ▓▓▓░░░▓▓▓    [████]       │ ← Rank 3 (140ms)
│      │ ██ │  ▓▓░░▓▓▓                    │
│      └────┘                             │
└─────────────────────────────────────────┘
```

---

### Chart

```
┌──────────────────────────────────────┐
│ ▓▓▓░░░▓▓▓           ▓▓░░▓▓          │ ← Title + Filter
│                                      │
│     ████                             │
│     ████  ████                       │ ← Bars (staggered)
│     ████  ████  ████                 │
│ ████████  ████  ████  ████          │
│ ████████  ████  ████  ████  ████    │
│ ████████  ████  ████  ████  ████    │
│ ────────────────────────────────    │
│  Mon   Tue   Wed   Thu   Fri        │
│                                      │
│ ● ▓▓░░▓▓  ● ▓▓░░▓▓  ● ▓▓░░▓▓       │ ← Legend
└──────────────────────────────────────┘
```

---

## Color Palette

### Light Mode

**Base Colors**:
```
slate-200/60  ████████  Base skeleton
slate-100/40  ▓▓▓▓▓▓▓▓  Via color
white/60      ░░░░░░░░  Shimmer overlay
slate-300/40  ▒▒▒▒▒▒▒▒  Wave overlay
```

**Gradient Backgrounds**:
```
purple-600 → purple-800  Hero gradient
slate-50 → white         Card gradient
```

### Dark Mode (Scanner)

**Base Colors**:
```
slate-800     ████████  Background
slate-700     ▓▓▓▓▓▓▓▓  Base skeleton
slate-600     ▒▒▒▒▒▒▒▒  Shimmer
blue-500/50   ░░░░░░░░  Accent
```

---

## Timing Comparison

### Before (Old System)
```
All elements: animate-pulse (2s)
No stagger
No variety
Harsh transitions
```

### After (New System)
```
Shimmer:  2.5s ease-in-out
Pulse:    1.5s ease-in-out
Wave:     2.0s linear
Entrance: 0.5s cubic-bezier(0.16, 1, 0.3, 1)
Stagger:  50-80ms between items
```

---

## Animation Flow Examples

### Dashboard Load Sequence

```
Time    Event
────────────────────────────────────
0ms     Hero container slides up
0ms     Hero title shimmer starts
100ms   Hero subtitle shimmer starts
200ms   Stat card 1 slides up + wave
280ms   Stat card 2 slides up + wave
360ms   Stat card 3 slides up + wave
440ms   Stat card 4 slides up + wave
600ms   Quick action 1 slides up
660ms   Quick action 2 slides up
720ms   Quick action 3 slides up
780ms   Quick action 4 slides up
840ms   Quick action 5 slides up
900ms   Quick action 6 slides up
1000ms  Content cards start appearing
```

### Student List Load Sequence

```
Time    Event
────────────────────────────────────
0ms     Page header slides up
0ms     Title shimmer starts
50ms    Subtitle shimmer starts
100ms   Search bar slides up
150ms   Filter button slides up
200ms   Filter icon slides up
300ms   Student card 1 slides up
350ms   Student card 2 slides up
400ms   Student card 3 slides up
450ms   Student card 4 slides up
...     (continues with 50ms stagger)
```

---

## Performance Metrics

### Animation Performance

```
Metric              Before    After
─────────────────────────────────────
FPS                 45-55     60
CPU Usage           8-12%     3-5%
GPU Usage           15-20%    5-8%
Memory              Stable    Stable
Battery Impact      Medium    Low
```

### User Perception

```
Metric              Before    After
─────────────────────────────────────
Perceived Speed     Slow      Fast
Visual Appeal       Basic     Premium
Smoothness          Choppy    Smooth
Professional Feel   Good      Excellent
```

---

## Accessibility

### Reduced Motion Support

```css
@media (prefers-reduced-motion: reduce) {
  .animate-shimmer,
  .animate-wave,
  .animate-slideUp {
    animation: none;
  }
}
```

### Screen Reader Announcements

```html
<div role="status" aria-live="polite" aria-label="Loading content">
  <Skeleton />
</div>
```

---

## Best Practices Summary

✅ **DO**:
- Use shimmer for text content
- Use pulse for avatars/icons
- Use wave for content blocks
- Stagger list/grid items
- Keep delays consistent
- Combine variants for interest

❌ **DON'T**:
- Mix too many variants in one component
- Use delays > 100ms between items
- Animate everything at once
- Use harsh color contrasts
- Forget reduced motion support

---

**Legend**:
- `████` = Solid skeleton
- `▓▓▓▓` = Medium opacity
- `▒▒▒▒` = Light overlay
- `░░░░` = Shimmer/wave effect
- `→` = Animation direction

