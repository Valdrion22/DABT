# Shell Quick Start Guide

## 🚀 The New Dashboard Shell is Live!

The premium AppShell component is now the main layout for all dashboard pages.

## ✅ What You Get

- **Apple-quality design** with glassmorphism and smooth animations
- **Responsive layout** that adapts from mobile to desktop
- **RTL support** for Arabic language
- **Proper z-index hierarchy** - no more UI conflicts!
- **Current class widget** with live updates
- **Bottom navigation** on mobile with elevated action button

## 🎯 Quick Rules for Pages

### 1. Don't Use Fixed Positioning at Top

❌ **BAD:**
```tsx
<div className="fixed top-0 left-0 right-0 z-50">
  {/* This will appear above the topbar! */}
</div>
```

✅ **GOOD:**
```tsx
<div className="relative" style={{ zIndex: 0 }}>
  {/* Content stays below the shell */}
</div>
```

### 2. Add Bottom Padding on Mobile

❌ **BAD:**
```tsx
<div className="p-4">
  {/* Content will be hidden behind bottom nav on mobile */}
</div>
```

✅ **GOOD:**
```tsx
<div className="p-4 pb-20 lg:pb-4">
  {/* Content is visible on mobile */}
</div>
```

### 3. Use the Standard Page Template

```tsx
export function MyPageClient() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div 
        className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6 pb-20 lg:pb-8"
        style={{ position: 'relative', zIndex: 0 }}
      >
        {/* Your page content here */}
        <h1>My Page</h1>
        <p>Content goes here...</p>
      </div>
    </div>
  );
}
```

## 📱 Responsive Breakpoints

- **Mobile**: < 1024px → Bottom nav + mobile topbar
- **Desktop**: ≥ 1024px → Sidebar + desktop topbar

## 🎨 Design Tokens

Use CSS variables for consistency:

```tsx
// Colors
bg-[var(--brand-600)]      // Purple primary
text-[var(--text-primary)]  // Dark text
border-[var(--border-hairline)] // Light border

// Spacing
p-[var(--space-4)]  // 16px padding
gap-[var(--space-3)] // 12px gap

// Radius
rounded-[var(--radius-card)]   // 16px
rounded-[var(--radius-widget)] // 20px
```

## 🔧 Adding Navigation Items

Edit `src/components/layout/dashboard-layout.tsx`:

```tsx
const sections: NavSection[] = [
  {
    id: 'main',
    label: 'MAIN MENU',
    labelAr: 'القائمة الرئيسية',
    items: [
      {
        id: 'my-page',
        label: 'My Page',
        labelAr: 'صفحتي',
        icon: MyIcon,
        href: '/dashboard/my-page',
      },
    ],
  },
];
```

## 🐛 Common Issues

### Issue: Content appears above topbar

**Fix:** Remove fixed positioning and add `position: relative` with `zIndex: 0`

### Issue: Content hidden on mobile

**Fix:** Add `pb-20 lg:pb-0` to your container

### Issue: Sidebar not showing

**Check:** Viewport width must be ≥1024px. Sidebar is hidden on mobile/tablet.

## 📚 More Info

- Full documentation: `docs/SHELL_INTEGRATION_COMPLETE.md`
- Demo page: `/shell-demo`
- Design tokens: `src/styles/shell-tokens.css`

## 🎉 That's It!

The shell handles all the complex layout logic. Just follow the simple rules above and your pages will look great on all devices!
