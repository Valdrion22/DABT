# Design System Guide

## 🎯 World-Class Standards

This design system is built to match the quality of products from **Apple, Notion, Figma, Google, and Microsoft**. Every component, animation, and interaction has been crafted with precision and intention.

## 📐 Design Tokens

All visual properties should reference centralized design tokens for consistency.

### Usage

```typescript
import { designTokens } from '@/lib/design-system/tokens';

// Colors
const primaryColor = designTokens.colors.brand.primary;
const textColor = designTokens.colors.text.primary;

// Spacing
const padding = designTokens.spacing[4]; // 16px

// Typography
const fontSize = designTokens.typography.fontSize.lg;
const fontWeight = designTokens.typography.fontWeight.semibold;

// Shadows
const cardShadow = designTokens.shadows.md;

// Border Radius
const borderRadius = designTokens.borderRadius.xl;
```

### Color System

```typescript
// Brand Colors
designTokens.colors.brand.primary        // #7C3AED (Purple 600)
designTokens.colors.brand.primaryHover   // #6D28D9 (Purple 700)
designTokens.colors.brand.primaryLight   // #F3E8FF (Purple 50)

// Semantic Colors
designTokens.colors.semantic.success     // #10B981 (Green 500)
designTokens.colors.semantic.warning     // #F59E0B (Amber 500)
designTokens.colors.semantic.error       // #EF4444 (Red 500)
designTokens.colors.semantic.info        // #3B82F6 (Blue 500)

// Neutral Scale
designTokens.colors.neutral[50]          // Lightest
designTokens.colors.neutral[900]         // Darkest

// Text Colors
designTokens.colors.text.primary         // Main text
designTokens.colors.text.secondary       // Secondary text
designTokens.colors.text.tertiary        // Tertiary text
```

## 🎬 Animation System

All animations use Framer Motion with Apple-quality easing curves.

### Basic Usage

```typescript
import { motion } from 'framer-motion';
import { 
  slideUpVariants, 
  transitions,
  buttonVariants 
} from '@/lib/design-system/animations';

// Slide up animation
<motion.div
  variants={slideUpVariants}
  initial="hidden"
  animate="visible"
  transition={transitions.standard}
>
  Content
</motion.div>

// Button with hover/tap
<motion.button
  variants={buttonVariants}
  initial="rest"
  whileHover="hover"
  whileTap="tap"
>
  Click me
</motion.button>
```

### Available Variants

```typescript
// Fade
fadeVariants

// Slide
slideUpVariants
slideDownVariants
slideLeftVariants
slideRightVariants

// Scale
scaleVariants
scaleUpVariants

// Number counter
numberVariants

// List stagger
listContainerVariants
listItemVariants

// Card hover
cardHoverVariants

// Modal
modalBackdropVariants
modalContentVariants

// Toast
toastVariants

// Page transitions
pageVariants
```

### Transitions

```typescript
// Fast (150ms) - buttons, toggles
transitions.fast

// Standard (250ms) - cards, modals
transitions.standard

// Smooth (350ms) - page transitions
transitions.smooth

// Spring physics
transitions.spring
transitions.springBouncy
transitions.springGentle
```

### List Stagger Example

```typescript
<motion.ul
  variants={listContainerVariants}
  initial="hidden"
  animate="visible"
>
  {items.map((item) => (
    <motion.li
      key={item.id}
      variants={listItemVariants}
    >
      {item.content}
    </motion.li>
  ))}
</motion.ul>
```

## 🧩 Component Primitives

### Button Component

World-class button with animations and loading states.

```typescript
import { Button, IconButton } from '@/components/primitives/Button';
import { Plus, Save } from 'lucide-react';

// Primary button
<Button variant="primary" size="md">
  Save Changes
</Button>

// With icons
<Button 
  variant="primary" 
  leftIcon={<Plus className="w-5 h-5" />}
>
  Add Student
</Button>

// Loading state
<Button loading>
  Saving...
</Button>

// Icon button
<IconButton
  icon={<Save className="w-5 h-5" />}
  aria-label="Save"
  variant="ghost"
/>

// Full width
<Button fullWidth variant="primary">
  Continue
</Button>
```

#### Button Variants

- `primary` - Main actions (purple gradient)
- `secondary` - Secondary actions (gray gradient)
- `outline` - Tertiary actions (white with border)
- `ghost` - Minimal actions (transparent)
- `danger` - Destructive actions (red gradient)

#### Button Sizes

- `sm` - Small (h-9, 36px)
- `md` - Medium (h-11, 44px)
- `lg` - Large (h-14, 56px)

## 🎨 Design Principles

### 1. Clarity Over Complexity

```typescript
// ❌ Bad: Too many options, overwhelming
<div className="flex flex-col gap-2">
  <Button>Option 1</Button>
  <Button>Option 2</Button>
  <Button>Option 3</Button>
  <Button>Option 4</Button>
  <Button>Option 5</Button>
</div>

// ✅ Good: Clear primary action
<div className="flex gap-3">
  <Button variant="primary">Save</Button>
  <Button variant="ghost">Cancel</Button>
</div>
```

### 2. Consistency Over Randomness

```typescript
// ❌ Bad: Inconsistent spacing
<div className="mb-4">
  <div className="mb-3">
    <div className="mb-5">

// ✅ Good: Consistent spacing scale
<div className="mb-4">  // 16px
  <div className="mb-4">  // 16px
    <div className="mb-4">  // 16px
```

### 3. Quality Over Quantity

```typescript
// ❌ Bad: Many mediocre animations
<div className="animate-bounce animate-pulse animate-spin">

// ✅ Good: One perfect animation
<motion.div
  variants={slideUpVariants}
  transition={transitions.smooth}
>
```

## 📏 Spacing System

Use the 4px base unit (0.25rem) for all spacing.

```typescript
// Spacing scale
designTokens.spacing[1]  // 4px
designTokens.spacing[2]  // 8px
designTokens.spacing[3]  // 12px
designTokens.spacing[4]  // 16px
designTokens.spacing[6]  // 24px
designTokens.spacing[8]  // 32px
designTokens.spacing[12] // 48px
```

### Common Patterns

```typescript
// Card padding
className="p-6"  // 24px

// Section spacing
className="space-y-8"  // 32px between items

// Button gap
className="gap-2"  // 8px between icon and text

// Grid gap
className="gap-4"  // 16px between grid items
```

## 🔤 Typography

### Font Families

```typescript
// Sans-serif (default)
designTokens.typography.fontFamily.sans

// Monospace (code)
designTokens.typography.fontFamily.mono

// Arabic
designTokens.typography.fontFamily.arabic
```

### Font Sizes

```typescript
// Headings
text-4xl  // 36px - Page titles
text-3xl  // 30px - Section titles
text-2xl  // 24px - Card titles
text-xl   // 20px - Subsections

// Body
text-base // 16px - Default body
text-sm   // 14px - Secondary text
text-xs   // 12px - Captions
```

### Font Weights

```typescript
font-normal    // 400 - Body text
font-medium    // 500 - Emphasis
font-semibold  // 600 - Headings
font-bold      // 700 - Strong emphasis
```

## 🎭 Shadows

Use shadows to create depth and hierarchy.

```typescript
// Subtle elevation
shadow-sm   // Cards at rest

// Standard elevation
shadow-md   // Hover states

// Strong elevation
shadow-lg   // Modals, dropdowns

// Colored shadows (CTAs)
shadow-lg shadow-purple-500/30  // Primary buttons
shadow-lg shadow-red-500/30     // Danger buttons
```

## 📱 Responsive Design

Mobile-first approach with consistent breakpoints.

```typescript
// Breakpoints
sm: 640px   // Mobile landscape
md: 768px   // Tablet
lg: 1024px  // Desktop
xl: 1280px  // Large desktop

// Usage
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
```

## ♿ Accessibility

### Touch Targets

Minimum 44px for all interactive elements.

```typescript
// Buttons
className="h-11"  // 44px minimum

// Icon buttons
className="w-11 h-11"  // 44px × 44px

// Comfortable size
className="h-14"  // 56px
```

### Focus States

Always include visible focus indicators.

```typescript
className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
```

### ARIA Labels

```typescript
<IconButton
  icon={<Save />}
  aria-label="Save changes"  // Required for icon-only buttons
/>
```

## 🚀 Performance

### Code Splitting

```typescript
// Dynamic imports for heavy components
const HeavyComponent = dynamic(
  () => import('./HeavyComponent'),
  { ssr: false }
);
```

### Animation Performance

```typescript
// Use transform and opacity (GPU-accelerated)
// ✅ Good
transform: 'translateY(10px)'
opacity: 0.5

// ❌ Bad (causes layout thrashing)
top: '10px'
height: '100px'
```

### Reduced Motion

```typescript
import { getReducedMotionTransition } from '@/lib/design-system/animations';

// Respects user preferences
transition={getReducedMotionTransition(transitions.standard)}
```

## 📝 Code Examples

### World-Class Card

```typescript
<motion.div
  variants={cardHoverVariants}
  initial="rest"
  whileHover="hover"
  whileTap="tap"
  className={cn(
    'p-6 rounded-2xl',
    'bg-white border border-slate-200',
    'shadow-sm',
    'transition-all duration-200',
    'cursor-pointer'
  )}
>
  <h3 className="text-xl font-semibold text-slate-900 mb-2">
    Card Title
  </h3>
  <p className="text-sm text-slate-600">
    Card description
  </p>
</motion.div>
```

### Animated Number

```typescript
<motion.div
  key={value}
  variants={numberVariants}
  initial="hidden"
  animate="visible"
  className="text-4xl font-bold text-purple-600"
>
  {value}
</motion.div>
```

### Staggered List

```typescript
<motion.div
  variants={listContainerVariants}
  initial="hidden"
  animate="visible"
>
  {items.map((item, index) => (
    <motion.div
      key={item.id}
      variants={listItemVariants}
      className="p-4 bg-white rounded-xl border border-slate-200"
    >
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

## 🎯 Quality Checklist

Before shipping any component, verify:

- [ ] Uses design tokens (no hardcoded values)
- [ ] Smooth animations (60fps)
- [ ] Accessible (keyboard, screen reader, ARIA)
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Touch-friendly (44px minimum)
- [ ] Loading states
- [ ] Error states
- [ ] Empty states
- [ ] Consistent spacing
- [ ] Proper typography
- [ ] Focus indicators
- [ ] Reduced motion support

## 🌟 Expected User Reaction

When someone uses a component built with this system:

> "This feels extremely polished"
> "Everything is where I expect it to be"
> "This is simple, but very powerful"
> "This feels like a top global product"

---

**Remember:** Every pixel matters. Every animation should have purpose. Every interaction should feel natural. This is world-class.
