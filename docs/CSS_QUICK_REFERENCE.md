# CSS Quick Reference - Dabt Design System

## 🎨 Brand Colors

```css
/* Use semantic tokens, not raw colors */
var(--primary)      /* Duo Purple #A855F7 */
var(--accent)       /* Electric Blue #3B82F6 */
var(--success)      /* Parrot Green #58CC02 */
var(--warning)      /* Mango Orange #FF9600 */
var(--danger)       /* Berry Red #FF4B4B */
```

## 🃏 Chunky Cards (Duolingo-style)

```tsx
{/* Base white card */}
<div className="chunky-card p-6">Content</div>

{/* Colored variants */}
<div className="chunky-card-primary p-6">Primary Action</div>
<div className="chunky-card-success p-6">Success Message</div>
<div className="chunky-card-warning p-6">Warning Alert</div>
<div className="chunky-card-danger p-6">Error State</div>
<div className="chunky-card-accent p-6">Secondary Action</div>
```

## 🎭 Editorial Components

```tsx
{/* Cards */}
<div className="editorial-card">Standard card with hover</div>
<div className="editorial-hero">Hero section with gradient</div>
<div className="editorial-glass">Glassmorphism effect</div>
<div className="editorial-section">Section container</div>

{/* Buttons */}
<button className="editorial-btn-primary">Primary CTA</button>
<button className="editorial-btn-secondary">Secondary Action</button>

{/* Typography */}
<h1 className="editorial-display-lg">Large Display</h1>
<h2 className="editorial-display-sm">Small Display</h2>
<h3 className="editorial-headline-md">Headline</h3>
<p className="editorial-body-md">Body text</p>
<span className="editorial-label-md">Label</span>
<span className="editorial-gradient-text">Gradient text</span>
```

## ⏱️ Animation Timing

```css
/* Use timing tokens, not hardcoded values */
transition: transform var(--duration-fast) var(--easing-standard);
animation: pulse var(--duration-pulse) ease infinite;

/* Available durations */
--duration-instant: 100ms
--duration-fast: 150ms
--duration-normal: 300ms
--duration-slow: 500ms
--duration-pulse: 2s
--duration-float: 3s

/* Available easings */
--easing-standard: cubic-bezier(0.4, 0, 0.2, 1)
--easing-bounce: cubic-bezier(0.34, 1.56, 0.64, 1)
```

## 📏 Spacing Scale

```css
/* Use spacing tokens, not hardcoded px */
padding: var(--sp-6);
margin: var(--sp-4);
gap: var(--sp-8);

/* Available sizes (8px base) */
--sp-1: 4px
--sp-2: 8px
--sp-3: 12px
--sp-4: 16px
--sp-5: 20px
--sp-6: 24px
--sp-8: 32px
--sp-10: 40px
--sp-12: 48px
--sp-16: 64px
```

## 🔘 Border Radius

```css
/* Use radius tokens */
border-radius: var(--radius-lg);

/* Available sizes */
--radius-sm: 8px
--radius-md: 12px
--radius-lg: 16px
--radius-xl: 24px
--radius-pill: 999px
```

## 🌑 Shadows

```css
/* Use shadow tokens */
box-shadow: var(--shadow-card);

/* Available shadows */
--shadow-xs: Minimal shadow
--shadow-sm: Small shadow
--shadow-card: Card shadow
--shadow-elevated: Elevated shadow
--shadow-glow: Glow effect
--shadow-md: Medium shadow
--shadow-ambient: Ambient shadow
--shadow-chunky: Bottom border (4px)
```

## 🎨 Creating Custom Colors

```css
/* Use color-mix for transparency */
background: color-mix(in srgb, var(--primary) 8%, transparent);

/* Use color-mix for darkening */
border-color: color-mix(in srgb, var(--success) 80%, black);

/* Use color-mix for lightening */
background: color-mix(in srgb, var(--danger) 90%, white);
```

## 📱 Responsive Breakpoints

```css
/* Mobile first approach */
@media (max-width: 768px) {
  /* Mobile styles */
}

@media (max-width: 1200px) {
  /* Tablet styles */
}

@media (min-width: 1280px) {
  /* Desktop styles */
}
```

## ♿ Accessibility

```css
/* Reduced motion support (automatic) */
@media (prefers-reduced-motion: reduce) {
  /* Animations disabled automatically */
}

/* Focus states (automatic) */
*:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
```

## 🌍 RTL Support

```tsx
{/* Use logical properties */}
<div className="ps-4 pe-2">  {/* padding-inline-start/end */}
<p className="text-start">   {/* text-align: start */}

{/* Arabic text */}
<p lang="ar" className="arabic-text">النص العربي</p>
```

## 🎬 Animations

```tsx
{/* Available animation classes */}
<div className="animate-float">Floating animation</div>
<div className="badge-now">Pulse ring animation</div>
<div className="hero-stagger">Staggered fade-in</div>
<div className="animate-shimmer">Shimmer effect</div>
<div className="animate-bounce-subtle">Subtle bounce</div>
<div className="animate-pulse-slow">Slow pulse</div>
<div className="animate-glow-pulse">Glow pulse</div>
```

## 📜 Scrollbars

```tsx
{/* Custom scrollbar */}
<div className="scrollbar-custom overflow-y-auto">
  {/* Content */}
</div>

{/* Specific scrollbar styles */}
<div className="main-scroll">Main content</div>
<div className="panel-scroll">Side panel</div>
```

## 🎯 Common Patterns

### Metric Card
```tsx
<div className="chunky-card p-6">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm text-[var(--text-secondary)]">Attendance</p>
      <p className="text-3xl font-bold text-[var(--success)]">96.5%</p>
    </div>
    <div className="w-12 h-12 rounded-full bg-[var(--success-dim)] flex items-center justify-center">
      <CheckCircle className="text-[var(--success)]" size={24} />
    </div>
  </div>
</div>
```

### Alert Card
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

### Status Badge
```tsx
<span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--success)] text-white text-sm font-medium">
  <CheckCircle size={14} />
  Present
</span>
```

## 🚫 Don't Do This

```css
/* ❌ Don't use hardcoded colors */
background: #A855F7;

/* ✅ Use semantic tokens */
background: var(--primary);

/* ❌ Don't use hardcoded timing */
transition: all 150ms ease;

/* ✅ Use timing tokens */
transition: all var(--duration-fast) var(--easing-standard);

/* ❌ Don't use hardcoded spacing */
padding: 24px;

/* ✅ Use spacing tokens */
padding: var(--sp-6);

/* ❌ Don't use rgba with hardcoded values */
background: rgba(168, 85, 247, 0.08);

/* ✅ Use color-mix */
background: color-mix(in srgb, var(--primary) 8%, transparent);
```

## 📚 More Resources

- **Full Code Review:** `CSS_CODE_REVIEW.md`
- **Implementation Guide:** `CSS_IMPLEMENTATION_GUIDE.md`
- **Brand Colors:** `BRAND_COLORS.md`
- **Improvements Applied:** `CSS_IMPROVEMENTS_APPLIED.md`
- **Reference Implementation:** `GLOBALS_CSS_IMPROVED.css`

## 🆘 Need Help?

1. Check if your browser supports `color-mix()` (Chrome 111+, Firefox 113+, Safari 16.2+)
2. Verify you're using semantic tokens, not raw colors
3. Test with reduced motion enabled
4. Review the full documentation files above
