# Shell Visual Guide

## Before vs After

### Before: Old Layout System
```
┌─────────────────────────────────────────┐
│  Old Topbar (separate component)       │
├──────┬──────────────────────────────────┤
│      │                                  │
│ Old  │  Page Content                    │
│ Side │  (sometimes appeared above       │
│ bar  │   topbar/sidebar - UI chaos!)    │
│      │                                  │
│      │                                  │
└──────┴──────────────────────────────────┘
```

**Problems:**
- ❌ Inconsistent z-index hierarchy
- ❌ Pages could appear above topbar/sidebar
- ❌ No unified design system
- ❌ Separate components with different styles
- ❌ Poor mobile experience

### After: Premium AppShell
```
Desktop (≥1024px):
┌─────────────────────────────────────────┐
│  Glassmorphic Topbar (z-index: 40)     │
│  [User] [Search] [Class] [Notifications]│
├──────┬──────────────────────────────────┤
│      │                                  │
│ Side │  Page Content (z-index: 0)      │
│ bar  │  ✓ Always below shell            │
│      │  ✓ Proper spacing                │
│ [📚] │  ✓ Beautiful gradients           │
│ [👤] │                                  │
│      │                                  │
└──────┴──────────────────────────────────┘

Mobile (<1024px):
┌─────────────────────────────────────────┐
│  Mobile Topbar (z-index: 40)           │
│  [☰] [Search] [🔔] [👤]                │
├─────────────────────────────────────────┤
│                                         │
│  Page Content (z-index: 0)             │
│  ✓ Starts below topbar                 │
│  ✓ Padding for bottom nav              │
│                                         │
│                                         │
├─────────────────────────────────────────┤
│  Bottom Nav (z-index: 40)              │
│  [🏠] [👥]  [📷]  [📊] [📜]           │
│           ↑ Elevated                    │
└─────────────────────────────────────────┘
```

**Benefits:**
- ✅ Strict z-index hierarchy
- ✅ Pages always below shell
- ✅ Unified design system
- ✅ Apple-quality animations
- ✅ Perfect mobile experience

## Z-Index Layers

```
Layer 12: Tooltips (1200)
Layer 11: Toasts (1100)
Layer 10: Modals (1000)
Layer 9:  Modal Overlays (900)
Layer 4:  Dropdowns (400)
Layer 6:  Sidebar/Topbar (60)
Layer 5:  Sticky Elements (50)
Layer 0:  Page Content (0)
```

## Component Hierarchy

```
AppShell (Provider)
├── Topbar (Desktop)
│   ├── User Avatar
│   ├── Search Bar
│   ├── Current Class Widget
│   └── Notifications
├── Sidebar (Desktop)
│   ├── Logo
│   ├── Navigation Sections
│   ├── Current Class Widget
│   └── User Menu
├── TopbarMobile (Mobile)
│   ├── Menu Button
│   ├── Search
│   └── User Avatar
├── BottomNav (Mobile)
│   ├── Nav Items (4)
│   └── Elevated Action
├── MobileDrawer
│   └── Full Navigation
├── Scrim (Overlay)
└── Main Content Area
    └── {children} ← Your pages go here
```

## Responsive Behavior

### Desktop (≥1024px)
- ✅ Sidebar visible (collapsible)
- ✅ Desktop topbar with full features
- ✅ Current class widget in sidebar
- ✅ No bottom navigation
- ✅ Full search bar

### Tablet (768px - 1023px)
- ✅ Bottom navigation
- ✅ Mobile topbar
- ✅ Elevated center action
- ✅ Slide-in drawer for full menu
- ✅ Compact search

### Mobile (<768px)
- ✅ Bottom navigation
- ✅ Mobile topbar
- ✅ Elevated center action
- ✅ Slide-in drawer
- ✅ Icon-only controls

## Current Class Widget

Desktop Sidebar:
```
┌─────────────────────────┐
│ ● CURRENT LESSON        │
│                         │
│ Grade 8A                │
│ 08:00–09:00 • Room 201  │
│                         │
│ [✓ Take Attendance]     │
│                         │
│ 5/30 students present   │
└─────────────────────────┘
```

Features:
- Live pulse animation (●)
- Gradient background
- Frosted glass attendance chip
- One-click attendance button
- Only visible when class is active

## Navigation Patterns

### Desktop Sidebar
```
MAIN MENU
  🏠 Dashboard
  👥 Students
  📅 Attendance
  🛡️ Behavior
  🚪 Exits
  📜 History
  📊 Reports

SYSTEM
  ⚙️ Settings
  ❓ Help & Support
```

### Mobile Bottom Nav
```
┌─────┬─────┬─────┬─────┬─────┐
│ 🏠  │ 👥  │ 📷  │ 📊  │ 📜  │
│ Home│Users│Scan │Stats│Hist │
└─────┴─────┴─────┴─────┴─────┘
         ↑ Elevated +6px
```

## Color System

### Brand Colors
- **Primary**: `#7C3AED` (Purple 600)
- **Hover**: `#8B5CF6` (Purple 500)
- **Light**: `#A78BFA` (Purple 400)
- **Tint**: `#F5F3FF` (Purple 50)

### Surface Colors
- **App Background**: `#FAFAFB`
- **Surface**: `#FFFFFF`
- **Muted**: `#F4F4F6`
- **Border**: `#ECECF0`

### Text Colors
- **Primary**: `#0F0F12` (Almost black)
- **Secondary**: `#6B6B74` (Gray)
- **Tertiary**: `#9A9AA3` (Light gray)

## Motion Design

### Durations
- **Micro**: 150ms (hover, focus)
- **Panel**: 220ms (sidebar, drawer)
- **Page**: 320ms (route transitions)

### Easing
- **Enter**: `cubic-bezier(0.22, 1, 0.36, 1)` (Smooth in)
- **Exit**: `cubic-bezier(0.4, 0, 1, 1)` (Quick out)

## Glassmorphism Effect

Topbar on scroll:
```css
background: rgba(255, 255, 255, 0.85)
backdrop-filter: blur(20px) saturate(180%)
border-bottom: 1px solid rgba(236, 236, 240, 0.6)
```

Current Class Widget:
```css
background: linear-gradient(135deg, #7C3AED, #A855F7)
backdrop-filter: blur(20px)
box-shadow: 0 8px 32px rgba(124, 58, 237, 0.25)
```

## Accessibility Features

- ✅ **Keyboard Navigation**: Tab, Enter, Escape
- ✅ **ARIA Labels**: All interactive elements
- ✅ **Focus Indicators**: Visible focus rings
- ✅ **Screen Reader**: Proper semantic HTML
- ✅ **Touch Targets**: Minimum 44px
- ✅ **Reduced Motion**: Respects user preference

## RTL Support

### LTR (English)
```
[Logo] [Nav Items]              [User]
```

### RTL (Arabic)
```
[User]              [Nav Items] [Logo]
```

All spacing uses logical properties:
- `padding-inline-start` instead of `padding-left`
- `margin-inline-end` instead of `margin-right`
- `border-inline-start` instead of `border-left`

## Performance Optimizations

1. **GPU Acceleration**: Transform and opacity only
2. **Lazy Loading**: Heavy components load on demand
3. **Memoization**: Prevent unnecessary re-renders
4. **CSS Containment**: Isolated layout updates
5. **Framer Motion**: Optimized animations

## Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 90+     | ✅ Full |
| Firefox | 88+     | ✅ Full |
| Safari  | 14+     | ✅ Full |
| Edge    | 90+     | ✅ Full |
| iOS Safari | 14+ | ✅ Full |
| Chrome Mobile | 90+ | ✅ Full |

## Testing Checklist

When creating a new page:

- [ ] Test on mobile (375px)
- [ ] Test on tablet (768px)
- [ ] Test on desktop (1024px+)
- [ ] Test RTL layout (Arabic)
- [ ] Test keyboard navigation
- [ ] Test with screen reader
- [ ] Verify z-index hierarchy
- [ ] Check bottom nav clearance
- [ ] Test scroll behavior
- [ ] Verify animations are smooth

## Examples

### Good Page Structure
```tsx
export function MyPage() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div 
        className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 space-y-6"
        style={{ position: 'relative', zIndex: 0 }}
      >
        <h1 className="text-4xl font-bold">My Page</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Cards */}
        </div>
      </div>
    </div>
  );
}
```

### Bad Page Structure
```tsx
// ❌ DON'T DO THIS
export function BadPage() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* This will appear above the topbar! */}
      <h1>Bad Page</h1>
    </div>
  );
}
```

## Summary

The new AppShell provides:
- 🎨 **Beautiful design** inspired by Apple, Duolingo, Notion
- 📱 **Perfect responsive** behavior on all devices
- 🌍 **Full RTL support** for Arabic
- ♿ **Accessibility** compliant
- ⚡ **High performance** with GPU acceleration
- 🎯 **Simple API** for developers

Just follow the simple rules and your pages will look amazing! 🚀
