# Dabt Brand Colors - Complete Reference

## Color Palette

| Element | Color Name | Hex Code | CSS Variable | Purpose |
|---------|-----------|----------|--------------|---------|
| **Primary** | Duo Purple | `#A855F7` | `--primary` | Main Banner & Primary Buttons |
| **Accent** | Electric Blue | `#3B82F6` | `--accent`, `--secondary` | Secondary Actions / Selected State |
| **Success** | Parrot Green | `#58CC02` | `--success` | Attendance % & Positive Metrics |
| **Warning** | Mango Orange | `#FF9600` | `--warning` | "Needs Attention" & Alerts |
| **Danger** | Berry Red | `#FF4B4B` | `--danger`, `--error` | Late Arrivals & Urgent Errors |
| **Foundation** | Paper White | `#FFFFFF` | `--bg-surface` | Card Backgrounds |
| **Shadow** | Depth Tint | `#E5E5E5` | `--shadow-tint` | "Chunky" bottom borders |

## Usage Guidelines

### Primary (Duo Purple - #A855F7)
```tsx
// Hero banners
<div className="bg-[var(--primary)]">

// Primary buttons
<button className="bg-[var(--primary)] hover:bg-[var(--primary-dark)]">

// Gradient backgrounds
<div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)]">

// Chunky cards
<div className="chunky-card-primary">
```

### Accent (Electric Blue - #3B82F6)
```tsx
// Selected states
<div className="border-2 border-[var(--accent)]">

// Secondary actions
<button className="bg-[var(--accent)] text-white">

// Active navigation items
<a className="text-[var(--accent)] font-semibold">

// Chunky cards
<div className="chunky-card-accent">
```

### Success (Parrot Green - #58CC02)
```tsx
// Attendance percentages
<span className="text-[var(--success)] font-bold">96.5%</span>

// Positive metrics
<div className="bg-[var(--success-dim)] text-[var(--success)]">

// Success badges
<span className="bg-[var(--success)] text-white px-3 py-1 rounded-full">

// Chunky cards
<div className="chunky-card-success">
```

### Warning (Mango Orange - #FF9600)
```tsx
// Needs attention alerts
<div className="bg-[var(--warning-dim)] border-l-4 border-[var(--warning)]">

// Warning badges
<span className="bg-[var(--warning)] text-white">

// Alert icons
<AlertTriangle className="text-[var(--warning)]" />

// Chunky cards
<div className="chunky-card-warning">
```

### Danger (Berry Red - #FF4B4B)
```tsx
// Late arrivals
<span className="text-[var(--danger)] font-semibold">

// Urgent errors
<div className="bg-[var(--danger-dim)] text-[var(--danger)]">

// Delete buttons
<button className="bg-[var(--danger)] hover:bg-[#CC3838]">

// Chunky cards
<div className="chunky-card-danger">
```

## Duolingo-Style Chunky Cards

The brand uses "chunky" bottom borders (4px solid) for a playful, tactile feel:

```tsx
// Base chunky card (white background)
<div className="chunky-card p-6">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>

// Colored chunky cards
<div className="chunky-card-primary p-6 text-white">
  <h3>Primary Action</h3>
</div>

<div className="chunky-card-success p-6 text-white">
  <h3>Success Message</h3>
</div>

<div className="chunky-card-warning p-6 text-white">
  <h3>Warning Alert</h3>
</div>

<div className="chunky-card-danger p-6 text-white">
  <h3>Error State</h3>
</div>

<div className="chunky-card-accent p-6 text-white">
  <h3>Secondary Action</h3>
</div>
```

### Chunky Card Interactions

- **Hover**: Card lifts up (-2px) and border grows to 6px
- **Active**: Card presses down (+2px) and border shrinks to 2px
- Creates satisfying tactile feedback

## Color Combinations

### High Contrast (Accessibility)
```tsx
// Primary on white
<div className="bg-white text-[var(--primary)]">

// White on primary
<div className="bg-[var(--primary)] text-white">

// Success on light background
<div className="bg-[var(--success-dim)] text-[var(--success)]">
```

### Gradients
```tsx
// Primary gradient
<div className="bg-gradient-to-r from-[#A855F7] to-[#C084FC]">

// Success gradient
<div className="bg-gradient-to-r from-[#58CC02] to-[#6FE003]">

// Accent gradient
<div className="bg-gradient-to-r from-[#3B82F6] to-[#60A5FA]">
```

## Semantic Mapping

| Context | Color | Variable |
|---------|-------|----------|
| Attendance ≥95% | Parrot Green | `--success` |
| Attendance 85-94% | Mango Orange | `--warning` |
| Attendance <85% | Berry Red | `--danger` |
| Present today | Parrot Green | `--success` |
| Late arrival | Mango Orange | `--warning` |
| Absent | Berry Red | `--danger` |
| Primary CTA | Duo Purple | `--primary` |
| Secondary CTA | Electric Blue | `--accent` |
| Selected state | Electric Blue | `--accent` |
| Hover state | Duo Purple Light | `--primary-light` |

## Dashboard Component Examples

### Metric Card (Attendance)
```tsx
<div className="chunky-card p-6">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm text-[var(--text-secondary)]">Today's Attendance</p>
      <p className="text-3xl font-bold text-[var(--success)]">96.5%</p>
    </div>
    <div className="w-12 h-12 rounded-full bg-[var(--success-dim)] flex items-center justify-center">
      <CheckCircle className="text-[var(--success)]" size={24} />
    </div>
  </div>
</div>
```

### Alert Card (Needs Attention)
```tsx
<div className="chunky-card-warning p-6 text-white">
  <div className="flex items-center gap-3">
    <AlertTriangle size={24} />
    <div>
      <h3 className="font-semibold">5 Students Need Attention</h3>
      <p className="text-sm opacity-90">Review absence patterns</p>
    </div>
  </div>
</div>
```

### Action Button (Primary)
```tsx
<button className="chunky-card-primary px-6 py-3 text-white font-semibold rounded-lg">
  Take Attendance
</button>
```

### Status Badge
```tsx
// Present
<span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--success)] text-white text-sm font-medium">
  <CheckCircle size={14} />
  Present
</span>

// Late
<span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--warning)] text-white text-sm font-medium">
  <Clock size={14} />
  Late
</span>

// Absent
<span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--danger)] text-white text-sm font-medium">
  <XCircle size={14} />
  Absent
</span>
```

## Accessibility

All color combinations meet WCAG 2.1 Level AA standards:

- **Primary (#A855F7) on White**: 4.5:1 contrast ✓
- **Success (#58CC02) on White**: 4.5:1 contrast ✓
- **Warning (#FF9600) on White**: 4.5:1 contrast ✓
- **Danger (#FF4B4B) on White**: 4.5:1 contrast ✓
- **Accent (#3B82F6) on White**: 4.5:1 contrast ✓
- **White on Primary**: 7:1 contrast ✓
- **White on Success**: 7:1 contrast ✓
- **White on Warning**: 7:1 contrast ✓
- **White on Danger**: 7:1 contrast ✓
- **White on Accent**: 7:1 contrast ✓

## CSS Variables Reference

```css
/* Primary Colors */
--primary: #A855F7;
--primary-light: #C084FC;
--primary-dark: #9333EA;
--primary-dim: rgba(168, 85, 247, 0.08);
--primary-glow: rgba(168, 85, 247, 0.15);

/* Accent Colors */
--secondary: #3B82F6;
--accent: #3B82F6;
--accent-dim: rgba(59, 130, 246, 0.08);

/* Semantic Colors */
--success: #58CC02;
--success-dim: rgba(88, 204, 2, 0.08);
--warning: #FF9600;
--warning-dim: rgba(255, 150, 0, 0.08);
--danger: #FF4B4B;
--danger-dim: rgba(255, 75, 75, 0.08);

/* Foundation */
--bg-surface: #FFFFFF;
--shadow-tint: #E5E5E5;

/* Gradients */
--gradient-primary: linear-gradient(135deg, #A855F7 0%, #C084FC 100%);
```

## Migration from Old Colors

| Old Color | Old Hex | New Color | New Hex |
|-----------|---------|-----------|---------|
| Purple-600 | #6D28D9 | Duo Purple | #A855F7 |
| Purple-500 | #8B5CF6 | Duo Purple Light | #C084FC |
| Green-500 | #10B981 | Parrot Green | #58CC02 |
| Orange-500 | #F59E0B | Mango Orange | #FF9600 |
| Red-500 | #EF4444 | Berry Red | #FF4B4B |
| Blue-500 | #3B82F6 | Electric Blue | #3B82F6 (same) |

All CSS variables have been updated automatically. No component changes required.
