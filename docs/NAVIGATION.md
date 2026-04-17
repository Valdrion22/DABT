# Navigation Architecture Documentation

## Overview

The navigation system in Dabt uses a centralized configuration approach to ensure consistency across desktop (Sidebar) and mobile (MobileNav) layouts. All navigation items are defined in a single source of truth, making it easy to add, modify, or remove navigation items without duplicating code.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│         navigation.config.ts (Single Source of Truth)       │
│  - Defines all navigation items and sections                │
│  - Provides TypeScript interfaces for type safety           │
│  - Includes runtime validation in development mode          │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                ▼                       ▼
        ┌──────────────────┐   ┌──────────────────┐
        │  NavItem         │   │  NavSection      │
        │  Component       │   │  Component       │
        │  - Renders link  │   │  - Groups items  │
        │  - Active state  │   │  - Section title │
        │  - ARIA attrs    │   │  - Maps items    │
        └──────────────────┘   └──────────────────┘
                │                       │
                └───────────┬───────────┘
                            ▼
        ┌──────────────────────────────────────┐
        │  Sidebar (Desktop)                   │
        │  - Uses NavSection components        │
        │  - Hidden on mobile (lg:flex)        │
        │  - Fixed left sidebar layout         │
        └──────────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────────┐
        │  MobileNav (Mobile)                  │
        │  - Uses NavSection components        │
        │  - Slide-in drawer with backdrop     │
        │  - Closes on item click              │
        └──────────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────────┐
        │  DashboardLayout                     │
        │  - Manages mobile menu state         │
        │  - Renders both Sidebar & MobileNav  │
        │  - Provides hamburger menu button    │
        └──────────────────────────────────────┘
```

## Adding New Navigation Items

### Step 1: Edit navigation.config.ts

Open `apps/web/src/lib/config/navigation.config.ts` and add your item to the appropriate section:

```typescript
// Import the icon from lucide-react
import { NewIcon } from 'lucide-react';

export const navigationConfig = {
  sections: [
    {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        // ... existing items ...
        {
          icon: NewIcon,
          label: 'New Feature',
          href: '/new-feature',
          ariaLabel: 'Navigate to New Feature', // Optional
        },
      ],
    },
    // ... other sections ...
  ],
} as const satisfies NavigationConfig;
```

### Step 2: Verify Changes

The new item will automatically appear in both Sidebar and MobileNav. No other files need to be modified.

### Best Practices

1. **Use descriptive labels**: Labels should clearly indicate what the page does
2. **Use appropriate icons**: Choose icons that visually represent the feature
3. **Provide ARIA labels**: Add custom `ariaLabel` for better accessibility
4. **Keep hrefs consistent**: All hrefs should start with `/` and match your route structure
5. **Group related items**: Place related items in the same section

## Modifying Existing Items

### Change Label

```typescript
{
  icon: LayoutDashboard,
  label: 'Dashboard', // Change this
  href: '/dashboard',
}
```

### Change Icon

```typescript
import { NewIcon } from 'lucide-react';

{
  icon: NewIcon, // Change this
  label: 'Dashboard',
  href: '/dashboard',
}
```

### Change Route

```typescript
{
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: '/new-dashboard-route', // Change this
}
```

### Change ARIA Label

```typescript
{
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: '/dashboard',
  ariaLabel: 'Navigate to the main dashboard', // Change this
}
```

## Removing Navigation Items

Simply delete the item object from the section:

```typescript
items: [
  // Remove the item you don't want
  // {
  //   icon: OldIcon,
  //   label: 'Old Feature',
  //   href: '/old-feature',
  // },
]
```

## Creating New Sections

Add a new section object to the `sections` array:

```typescript
export const navigationConfig = {
  sections: [
    // ... existing sections ...
    {
      id: 'new-section', // Must be unique
      title: 'New Section',
      items: [
        {
          icon: NewIcon,
          label: 'New Item',
          href: '/new-item',
        },
      ],
    },
  ],
} as const satisfies NavigationConfig;
```

## Component Usage

### NavItem Component

Renders a single navigation link with icon, label, and active state:

```tsx
import { NavItem } from '@/components/navigation/nav-item';
import { LayoutDashboard } from 'lucide-react';

const item = {
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: '/dashboard',
};

export function MyComponent() {
  const pathname = usePathname();
  const isActive = pathname === item.href;

  return (
    <NavItem
      item={item}
      isActive={isActive}
      onClick={() => console.log('Clicked')}
      className="custom-class"
    />
  );
}
```

### NavSection Component

Renders a group of navigation items under a section title:

```tsx
import { NavSection } from '@/components/navigation/nav-section';
import { navigationConfig } from '@/lib/config/navigation.config';
import { usePathname } from 'next/navigation';

export function MyComponent() {
  const pathname = usePathname();

  return (
    <NavSection
      section={navigationConfig.sections[0]}
      currentPath={pathname}
      onItemClick={() => console.log('Item clicked')}
      className="custom-class"
    />
  );
}
```

## Accessibility Guidelines

### ARIA Labels

Always provide meaningful ARIA labels for screen reader users:

```typescript
{
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: '/dashboard',
  ariaLabel: 'Navigate to Dashboard', // Descriptive label
}
```

### Active State

The active state is automatically announced to screen readers:

```typescript
// When isActive={true}, aria-current="page" is set
<NavItem item={item} isActive={true} />
// Renders: <a aria-current="page" aria-label="...">
```

### Keyboard Navigation

All navigation items are keyboard accessible:

- **Tab**: Move focus to next item
- **Shift+Tab**: Move focus to previous item
- **Enter**: Activate link
- **Space**: Activate link

### Semantic HTML

The navigation uses semantic HTML elements:

- `<nav>`: Navigation container
- `<section>`: Section grouping
- `<a>`: Navigation links
- `<h3>`: Section titles

## Performance Considerations

### Memoization

Both `NavItem` and `NavSection` are wrapped with `React.memo` to prevent unnecessary re-renders:

```typescript
export const NavItem = memo(function NavItem({ ... }) {
  // Component only re-renders when props change
});
```

### Active State Calculation

Active state uses simple string comparison (O(1) complexity):

```typescript
const isActive = currentPath === item.href; // Fast!
```

### Icon Tree-Shaking

Icons are imported as named imports, allowing webpack to tree-shake unused icons:

```typescript
import { LayoutDashboard, Settings } from 'lucide-react';
// Only these two icons are included in the bundle
```

## RTL Layout Support

The navigation components support RTL (Right-to-Left) layout for Arabic:

### Logical Properties

Use logical properties instead of directional properties:

```typescript
// ✅ Good - Works in both LTR and RTL
className="px-4 ps-2 pe-2"

// ❌ Bad - Only works in LTR
className="px-4 pl-2 pr-2"
```

### Direction-Aware Icons

Icons automatically rotate in RTL mode:

```typescript
<ChevronRight className="rtl:rotate-180" />
```

## Testing

### Unit Tests

Test individual components:

```bash
npm test -- nav-item.test.tsx
npm test -- nav-section.test.tsx
```

### Integration Tests

Test the complete navigation flow:

```bash
npm test -- navigation.integration.test.tsx
```

### Accessibility Tests

Test WCAG compliance:

```bash
npm test -- accessibility.test.tsx
```

### Performance Tests

Test render performance and memoization:

```bash
npm test -- performance.test.tsx
```

## Common Mistakes

### ❌ Mistake 1: Forgetting to Import Icon

```typescript
// ❌ Wrong - Icon not imported
{
  icon: NewIcon, // Error: NewIcon is not defined
  label: 'New Feature',
  href: '/new-feature',
}
```

**Solution**: Import the icon from lucide-react:

```typescript
// ✅ Correct
import { NewIcon } from 'lucide-react';

{
  icon: NewIcon,
  label: 'New Feature',
  href: '/new-feature',
}
```

### ❌ Mistake 2: Invalid href Path

```typescript
// ❌ Wrong - href doesn't start with /
{
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: 'dashboard', // Error: must start with /
}
```

**Solution**: Always start hrefs with `/`:

```typescript
// ✅ Correct
{
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: '/dashboard',
}
```

### ❌ Mistake 3: Empty Label

```typescript
// ❌ Wrong - Empty label
{
  icon: LayoutDashboard,
  label: '', // Error: label must be non-empty
  href: '/dashboard',
}
```

**Solution**: Provide a descriptive label:

```typescript
// ✅ Correct
{
  icon: LayoutDashboard,
  label: 'Dashboard',
  href: '/dashboard',
}
```

### ❌ Mistake 4: Duplicate Section IDs

```typescript
// ❌ Wrong - Duplicate IDs
sections: [
  {
    id: 'menu', // Duplicate!
    title: 'Menu 1',
    items: [...],
  },
  {
    id: 'menu', // Duplicate!
    title: 'Menu 2',
    items: [...],
  },
]
```

**Solution**: Use unique section IDs:

```typescript
// ✅ Correct
sections: [
  {
    id: 'main-menu',
    title: 'Main Menu',
    items: [...],
  },
  {
    id: 'system-menu',
    title: 'System Menu',
    items: [...],
  },
]
```

### ❌ Mistake 5: Empty Section

```typescript
// ❌ Wrong - Empty items array
{
  id: 'empty-section',
  title: 'Empty Section',
  items: [], // Error: must have at least one item
}
```

**Solution**: Add at least one item to each section:

```typescript
// ✅ Correct
{
  id: 'main-menu',
  title: 'Main Menu',
  items: [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    },
  ],
}
```

## Troubleshooting

### Issue: New Item Not Appearing

**Cause**: Configuration not saved or TypeScript error

**Solution**:
1. Verify the file is saved
2. Check for TypeScript errors: `npm run typecheck`
3. Restart the dev server: `npm run dev:web`

### Issue: Active State Not Working

**Cause**: Route path doesn't match href exactly

**Solution**:
1. Verify the route path matches the href exactly
2. Check `usePathname()` returns the correct path
3. Use exact path matching (no partial matching)

### Issue: Icon Not Displaying

**Cause**: Icon not imported or invalid icon type

**Solution**:
1. Verify icon is imported from lucide-react
2. Check icon name is spelled correctly
3. Verify icon is a valid LucideIcon component

### Issue: ARIA Label Not Announced

**Cause**: Missing or empty ariaLabel

**Solution**:
1. Provide custom ariaLabel or ensure label is non-empty
2. Test with screen reader (NVDA, JAWS, VoiceOver)
3. Check browser console for warnings

### Issue: Mobile Menu Not Closing

**Cause**: onItemClick handler not passed or not working

**Solution**:
1. Verify onItemClick is passed to NavSection
2. Check MobileNav onClose handler is called
3. Verify state is updated correctly

## Related Files

- **Configuration**: `apps/web/src/lib/config/navigation.config.ts`
- **NavItem Component**: `apps/web/src/components/navigation/nav-item.tsx`
- **NavSection Component**: `apps/web/src/components/navigation/nav-section.tsx`
- **Sidebar Component**: `apps/web/src/components/layout/sidebar.tsx`
- **MobileNav Component**: `apps/web/src/components/layout/mobile-nav.tsx`
- **DashboardLayout**: `apps/web/src/components/layout/dashboard-layout.tsx`
- **Tests**: `apps/web/src/components/navigation/*.test.tsx`

## Design System

### Colors

- **Inactive**: `text-zinc-600` on `bg-white`
- **Hover**: `text-zinc-900` on `bg-zinc-100`
- **Active**: `text-purple-700` on `bg-purple-100`

### Typography

- **Label**: `text-sm` (14px)
- **Section Title**: `text-xs` (12px) uppercase

### Spacing

- **Item Padding**: `px-4 py-2` (16px horizontal, 8px vertical)
- **Section Padding**: `py-4` (16px vertical)
- **Gap**: `gap-3` (12px between icon and label)

### Icons

- **Size**: `w-5 h-5` (20px)
- **Color**: Inherits from text color

## Performance Targets

- **Render Time**: <16ms (60fps)
- **Active State Calculation**: <1ms (O(1) complexity)
- **Bundle Size**: <50KB gzipped (navigation components only)
- **Memory**: <1MB for 100 navigation items

## Future Enhancements

1. **Nested Navigation**: Support for nested menu items
2. **Badges**: Add notification badges to items
3. **Keyboard Shortcuts**: Support keyboard shortcuts for navigation
4. **Search**: Add search functionality for navigation items
5. **Customization**: Allow per-user navigation customization
6. **Analytics**: Track navigation usage

## Questions?

For questions or issues, please refer to:
- Design System: `apps/web/docs/DESIGN_SYSTEM.md`
- Accessibility: `apps/web/docs/ACCESSIBILITY.md`
- Code Standards: `.kiro/steering/code-standards.md`
