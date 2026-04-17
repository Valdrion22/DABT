# Dashboard Shell - Complete Guide

## Overview

The Dabt dashboard shell is a production-ready, responsive layout system optimized for desktop, tablet, and mobile devices. It features smooth animations, accessibility compliance, and Arabic RTL support.

## Components

### 1. Sidebar (Desktop)
**File**: `apps/web/src/components/layout/Sidebar.tsx`

**Features**:
- Fixed left sidebar on desktop (lg+ breakpoints)
- Custom scrollbar with smooth hover effects
- Enhanced branding with gradient logo and status indicator
- User profile card with dropdown menu
- Quick access to Help Center and Logout
- Optimized for Arabic RTL layout

**Design Details**:
- Width: 256px (16rem)
- Background: White with subtle gradient header
- Logo: Purple gradient (500-600) with green online status
- Scrollbar: Thin custom style (6px width)
- Profile: Gradient avatar with online indicator

**Accessibility**:
- Semantic `<aside>` element
- ARIA label on navigation
- Focus-visible styles
- Keyboard navigation support

---

### 2. Topbar (All Devices)
**File**: `apps/web/src/components/layout/Topbar.tsx`

**Features**:
- Sticky header with backdrop blur
- Responsive search bar with keyboard shortcuts
- Real-time clock and date display (tablet+)
- Notification badge with count
- Quick settings access
- Mobile menu toggle
- User profile with online status

**Responsive Behavior**:
- **Mobile (< 768px)**: Menu button + search + notifications + profile
- **Tablet (768px - 1024px)**: + Date/time display + settings button
- **Desktop (1024px+)**: Full feature set with keyboard shortcuts

**Design Details**:
- Height: 64px (4rem)
- Background: White with 95% opacity + backdrop blur
- Search: Max-width 672px (42rem)
- Notification badge: Red (500) with count
- Status indicator: Green (500) for online

**Keyboard Shortcuts**:
- `Cmd/Ctrl + K`: Focus search (visual hint shown)
- `Escape`: Close search/menus

---

### 3. MobileNav (Mobile & Tablet)
**File**: `apps/web/src/components/layout/mobile-nav.tsx`

**Features**:
- Slide-in drawer from start (RTL-aware)
- Backdrop with blur effect
- Touch-friendly close gestures
- Quick actions (Settings, Help, Logout)
- Enhanced user profile card
- Focus trap for accessibility
- Smooth animations

**Responsive Behavior**:
- **Mobile (< 640px)**: 288px width (18rem)
- **Tablet (640px - 1024px)**: 320px width (20rem)
- **Desktop (1024px+)**: Hidden (desktop sidebar shown)

**Design Details**:
- Animation: Slide-in from start (300ms ease-out)
- Backdrop: Black 60% opacity + blur
- Logo: Same as desktop with online status
- Profile: Gradient card with hover effects
- Quick actions: Icon + label buttons

**Accessibility**:
- `role="dialog"` with `aria-modal="true"`
- Focus trap on open
- Escape key to close
- Body scroll lock when open
- ARIA labels on all buttons

---

### 4. DashboardLayout (Container)
**File**: `apps/web/src/components/layout/dashboard-layout.tsx`

**Features**:
- Orchestrates all navigation components
- Mobile menu state management
- Escape key handler
- Body scroll lock
- Responsive padding
- Smooth transitions
- Auto-close on resize to desktop

**Responsive Padding**:
- **Mobile (< 640px)**: 16px (1rem)
- **Small tablet (640px - 768px)**: 20px (1.25rem)
- **Tablet (768px - 1024px)**: 24px (1.5rem)
- **Desktop (1024px+)**: 32px (2rem)

**Layout Structure**:
```
<div className="min-h-screen bg-neutral-50">
  <Sidebar /> {/* Desktop only */}
  <MobileNav /> {/* Mobile/Tablet only */}
  
  <div className="lg:ps-64"> {/* Offset for sidebar */}
    <Topbar />
    <main className="p-4 sm:p-5 md:p-6 lg:p-8">
      {children}
    </main>
  </div>
</div>
```

---

## Responsive Breakpoints

### Mobile First Approach
```css
/* Mobile: < 640px (default) */
- Single column layout
- Mobile nav drawer
- Compact topbar
- 16px padding

/* Small Tablet: 640px - 768px (sm:) */
- Wider mobile nav (320px)
- 20px padding

/* Tablet: 768px - 1024px (md:) */
- Date/time in topbar
- Settings button visible
- 24px padding

/* Desktop: 1024px+ (lg:) */
- Fixed sidebar (256px)
- Full topbar features
- Keyboard shortcuts
- 32px padding
```

---

## Design System

### Colors
```typescript
const colors = {
  // Primary
  purple: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    500: '#8b5cf6',
    600: '#7c3aed',
    700: '#6d28d9',
  },
  
  // Neutrals
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    900: '#171717',
  },
  
  // Status
  green: { 500: '#22c55e' }, // Online
  red: { 500: '#ef4444' },   // Notifications
};
```

### Typography
```css
/* Logo */
font-size: 16px (1rem)
font-weight: 700 (bold)
letter-spacing: -0.025em (tight)

/* User Name */
font-size: 12px (0.75rem)
font-weight: 600 (semibold)

/* Navigation Items */
font-size: 14px (0.875rem)
font-weight: 500 (medium)

/* Search Placeholder */
font-size: 14px (0.875rem)
font-weight: 400 (normal)
```

### Spacing
```css
/* Component Padding */
Sidebar: 12px (0.75rem)
Topbar: 16px - 24px (1rem - 1.5rem)
MobileNav: 12px (0.75rem)
Main Content: 16px - 32px (1rem - 2rem)

/* Component Gaps */
Navigation sections: 32px (2rem)
Navigation items: 8px (0.5rem)
Topbar actions: 8px - 16px (0.5rem - 1rem)
```

### Shadows
```css
/* Sidebar */
box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);

/* MobileNav */
box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);

/* Logo */
box-shadow: 0 10px 15px -3px rgb(139 92 246 / 0.3);

/* Profile Avatar */
box-shadow: 0 4px 6px -1px rgb(139 92 246 / 0.3);
```

### Animations
```css
/* Fade In */
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide In */
@keyframes slide-in-from-left {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

/* Duration */
Fast: 200ms
Normal: 300ms
Slow: 500ms

/* Easing */
ease-out: cubic-bezier(0, 0, 0.2, 1)
```

---

## Accessibility Features

### Keyboard Navigation
- `Tab`: Navigate through interactive elements
- `Shift + Tab`: Navigate backwards
- `Enter/Space`: Activate buttons and links
- `Escape`: Close mobile nav and modals
- `Cmd/Ctrl + K`: Focus search

### Screen Reader Support
- Semantic HTML elements (`<aside>`, `<nav>`, `<main>`)
- ARIA labels on icon-only buttons
- ARIA live regions for notifications
- ARIA modal for mobile nav
- Focus management on open/close

### Focus Management
- Visible focus indicators (2px purple outline)
- Focus trap in mobile nav
- Auto-focus on mobile nav open
- Restore focus on close

### Color Contrast
- All text meets WCAG AA standards
- Minimum 4.5:1 for normal text
- Minimum 3:1 for large text
- Status indicators use both color and shape

---

## RTL Support

### Logical Properties
```css
/* Instead of left/right, use start/end */
padding-inline-start: 1rem; /* ps-4 */
padding-inline-end: 1rem;   /* pe-4 */
margin-inline-start: 1rem;  /* ms-4 */
border-inline-end: 1px;     /* border-e */

/* Text alignment */
text-align: start; /* text-start */
```

### RTL-Aware Components
- Sidebar: Fixed to `start` (left in LTR, right in RTL)
- MobileNav: Slides from `start`
- Icons: Rotate 180° in RTL (chevrons, arrows)
- Search icon: Positioned at `start`
- Profile: Positioned at `end`

### Testing RTL
```html
<!-- Add to <html> tag -->
<html dir="rtl" lang="ar">
```

---

## Performance Optimizations

### Code Splitting
- Each component is client-side only (`'use client'`)
- Lazy loading for heavy components
- Dynamic imports for modals

### Rendering
- Memoized navigation sections
- Conditional rendering (mobile nav only when open)
- Optimized re-renders with proper dependencies

### Animations
- GPU-accelerated transforms
- Will-change hints for smooth animations
- Reduced motion support (prefers-reduced-motion)

### Bundle Size
- Tree-shaking unused icons
- Minimal dependencies
- Shared components (NavSection, NavItem)

---

## Browser Support

### Minimum Requirements
- Chrome/Edge 90+ (Chromium)
- Safari 14+ (iOS 14+)
- Firefox 88+
- Mobile: iOS 14+, Android 10+

### Required Features
- CSS Grid & Flexbox
- CSS Custom Properties
- Backdrop Filter (blur)
- Logical Properties
- Focus-visible pseudo-class

### Fallbacks
- No backdrop-filter: Solid background
- No logical properties: Standard left/right
- No custom scrollbar: Browser default

---

## Usage Examples

### Basic Dashboard Page
```tsx
import { DashboardLayout } from '@/components/layout/dashboard-layout';

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <h1>Dashboard Content</h1>
      {/* Your page content */}
    </DashboardLayout>
  );
}
```

### Custom Topbar Actions
```tsx
// Extend Topbar component
<Topbar 
  onMenuClick={() => setMobileNavOpen(true)}
  customActions={<CustomButton />}
/>
```

### Programmatic Mobile Nav
```tsx
const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

// Open from anywhere
<button onClick={() => setIsMobileNavOpen(true)}>
  Open Menu
</button>
```

---

## Testing Checklist

### Responsive Testing
- [ ] Mobile (375px - iPhone SE)
- [ ] Mobile (390px - iPhone 12/13/14)
- [ ] Tablet (768px - iPad)
- [ ] Tablet (820px - iPad Air)
- [ ] Desktop (1024px - Small laptop)
- [ ] Desktop (1440px - Standard)
- [ ] Desktop (1920px - Full HD)

### Interaction Testing
- [ ] Mobile nav opens/closes smoothly
- [ ] Escape key closes mobile nav
- [ ] Backdrop click closes mobile nav
- [ ] Search focus works
- [ ] Keyboard shortcuts work
- [ ] Notification badge displays correctly
- [ ] Profile menu accessible

### Accessibility Testing
- [ ] Keyboard navigation works
- [ ] Screen reader announces correctly
- [ ] Focus indicators visible
- [ ] Color contrast passes WCAG AA
- [ ] ARIA labels present
- [ ] Focus trap works in mobile nav

### RTL Testing
- [ ] Layout mirrors correctly
- [ ] Icons rotate appropriately
- [ ] Text alignment correct
- [ ] Animations work in RTL
- [ ] Logical properties applied

### Performance Testing
- [ ] No layout shift on load
- [ ] Smooth animations (60fps)
- [ ] Fast initial render
- [ ] No memory leaks
- [ ] Efficient re-renders

---

## Troubleshooting

### Mobile Nav Not Opening
```typescript
// Check state management
console.log('isMobileNavOpen:', isMobileNavOpen);

// Verify onClick handler
<Button onClick={() => {
  console.log('Menu clicked');
  setIsMobileNavOpen(true);
}}>
```

### Scrollbar Not Showing
```css
/* Ensure class is applied */
<nav className="scrollbar-thin overflow-y-auto">

/* Check global CSS imported */
import '@/app/globals.css';
```

### Layout Shift on Mobile Nav
```typescript
// Ensure scrollbar width calculation
const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
document.body.style.paddingRight = `${scrollbarWidth}px`;
```

### RTL Not Working
```html
<!-- Add dir attribute -->
<html dir="rtl" lang="ar">

<!-- Use logical properties -->
<div className="ps-4 pe-2"> {/* Not pl-4 pr-2 */}
```

---

## Future Enhancements

### Planned Features
- [ ] Collapsible sidebar (desktop)
- [ ] Breadcrumb navigation
- [ ] Command palette (Cmd+K)
- [ ] Theme switcher (light/dark)
- [ ] Multi-language support
- [ ] Notification center
- [ ] User profile dropdown
- [ ] Quick actions menu

### Performance Improvements
- [ ] Virtual scrolling for long nav lists
- [ ] Intersection observer for lazy loading
- [ ] Service worker caching
- [ ] Preload critical resources

### Accessibility Enhancements
- [ ] High contrast mode
- [ ] Reduced motion mode
- [ ] Font size controls
- [ ] Voice navigation support

---

## Resources

### Documentation
- [Next.js App Router](https://nextjs.org/docs/app)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [RTL Styling Guide](https://rtlstyling.com/)

### Tools
- [Responsive Design Checker](https://responsivedesignchecker.com/)
- [WAVE Accessibility Tool](https://wave.webaim.org/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [axe DevTools](https://www.deque.com/axe/devtools/)

---

**Last Updated**: March 25, 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
