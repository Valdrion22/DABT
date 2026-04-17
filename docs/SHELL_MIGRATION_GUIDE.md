# Shell Migration Guide

How to integrate the new dashboard shell into your existing app.

---

## ✅ Prerequisites

The shell system is already set up! All files are in place:

- ✅ Design tokens in `src/app/globals.css`
- ✅ Shell components in `src/components/shell/`
- ✅ Demo page at `/shell-demo`
- ✅ Framer Motion installed
- ✅ Lucide React icons installed

---

## 🚀 Quick Integration (3 Steps)

### Step 1: Define Your Navigation

Create a file `src/config/navigation.ts`:

```typescript
import { Home, LogOut, History, ScanLine, Settings, HelpCircle } from 'lucide-react';
import type { NavSection } from '@/components/shell';

export const mainNavigation: NavSection[] = [
  {
    id: 'main',
    label: 'MAIN MENU',
    labelAr: 'القائمة الرئيسية',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        labelAr: 'لوحة التحكم',
        icon: Home,
        href: '/dashboard',
      },
      {
        id: 'exits',
        label: 'Exit Management',
        labelAr: 'إدارة الخروج',
        icon: LogOut,
        href: '/dashboard/exits',
      },
      {
        id: 'history',
        label: 'History',
        labelAr: 'السجل',
        icon: History,
        href: '/dashboard/history',
      },
      {
        id: 'scanner',
        label: 'Scanner',
        labelAr: 'الماسح الضوئي',
        icon: ScanLine,
        href: '/dashboard/scanner',
      },
    ],
  },
  {
    id: 'system',
    label: 'SYSTEM',
    labelAr: 'النظام',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        labelAr: 'الإعدادات',
        icon: Settings,
        href: '/dashboard/settings',
      },
      {
        id: 'help',
        label: 'Help & Support',
        labelAr: 'المساعدة والدعم',
        icon: HelpCircle,
        href: '/dashboard/help',
      },
    ],
  },
];

export const mobileNavigation = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    labelAr: 'الرئيسية',
    icon: Home,
    href: '/dashboard',
  },
  {
    id: 'exits',
    label: 'Exits',
    labelAr: 'الخروج',
    icon: LogOut,
    href: '/dashboard/exits',
  },
  {
    id: 'history',
    label: 'History',
    labelAr: 'السجل',
    icon: History,
    href: '/dashboard/history',
  },
  {
    id: 'class',
    label: 'Class',
    labelAr: 'الحصة',
    icon: Home,
    href: '/dashboard/class',
  },
];

export const elevatedNavItem = {
  id: 'scanner',
  label: 'Scanner',
  labelAr: 'المسح',
  icon: ScanLine,
  href: '/dashboard/scanner',
};
```

### Step 2: Wrap Your Dashboard Layout

Update `src/app/dashboard/layout.tsx`:

```typescript
import { AppShell } from '@/components/shell';
import { mainNavigation, mobileNavigation, elevatedNavItem } from '@/config/navigation';
import { getCurrentUser } from '@/lib/supabase/server';
import type { UserProfile, CurrentClass } from '@/components/shell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  
  // Map your user data to shell format
  const userProfile: UserProfile = {
    id: user.id,
    name: user.name || 'User',
    nameAr: user.nameAr || 'مستخدم',
    role: user.role || 'Teacher',
    roleAr: user.roleAr || 'معلم',
  };

  // Get current class (from your schedule system)
  const currentClass: CurrentClass | null = null; // TODO: Fetch from schedule

  return (
    <AppShell
      sections={mainNavigation}
      bottomNavItems={mobileNavigation}
      elevatedNavItem={elevatedNavItem}
      user={userProfile}
      currentClass={currentClass}
      notificationCount={0} // TODO: Fetch from notifications
      onTakeAttendance={() => {
        // TODO: Navigate to attendance page
      }}
      onSearchOpen={() => {
        // TODO: Open command palette
      }}
      onNotificationsOpen={() => {
        // TODO: Open notifications panel
      }}
      onSettingsOpen={() => {
        // TODO: Navigate to settings
      }}
      onLanguageToggle={() => {
        // TODO: Toggle language
      }}
      onElevatedClick={() => {
        // TODO: Open scanner
      }}
    >
      {children}
    </AppShell>
  );
}
```

### Step 3: Test It!

```bash
npm run dev
```

Visit:
- `/shell-demo` — See the demo with all features
- `/dashboard` — Your actual dashboard with the new shell

---

## 🎨 Customization

### Change Brand Colors

Edit `src/app/globals.css`:

```css
:root {
  --brand-600: #YOUR_PRIMARY_COLOR;
  --brand-500: #YOUR_PRIMARY_LIGHT;
  --brand-400: #YOUR_PRIMARY_LIGHTER;
  --brand-50: #YOUR_PRIMARY_TINT;
  --brand-gradient: linear-gradient(135deg, #YOUR_PRIMARY 0%, #YOUR_ACCENT 100%);
}
```

### Add Custom Logo

```tsx
<AppShell
  logo={
    <div className="flex items-center gap-2">
      <img src="/logo.svg" alt="Logo" className="w-6 h-6" />
      <span className="font-semibold">Your App</span>
    </div>
  }
  // ... other props
>
```

### Integrate Current Class

```tsx
// In your dashboard layout
import { getCurrentClass } from '@/lib/schedule';

const currentClass = await getCurrentClass(user.id);

const currentClassData: CurrentClass | null = currentClass ? {
  id: currentClass.id,
  title: currentClass.name,
  titleAr: currentClass.nameAr,
  startTime: currentClass.startTime,
  endTime: currentClass.endTime,
  room: currentClass.room,
  attendanceCount: currentClass.attendanceCount,
  totalStudents: currentClass.totalStudents,
} : null;
```

### Handle Modal Overlays

When opening a modal:

```tsx
import { useShell } from '@/components/shell';

function MyModal() {
  const { setOverlayOpen } = useShell();

  useEffect(() => {
    setOverlayOpen(true);
    return () => setOverlayOpen(false);
  }, [setOverlayOpen]);

  return (
    <div style={{ zIndex: 'var(--z-modal)' }}>
      {/* Your modal content */}
    </div>
  );
}
```

---

## 🔧 Advanced Integration

### Command Palette Search

```tsx
import { useState } from 'react';
import { useShell } from '@/components/shell';

function CommandPalette() {
  const [open, setOpen] = useState(false);
  const { setOverlayOpen } = useShell();

  useEffect(() => {
    setOverlayOpen(open);
  }, [open, setOverlayOpen]);

  // Your command palette implementation
}

// In AppShell
<AppShell
  onSearchOpen={() => setCommandPaletteOpen(true)}
  // ...
/>
```

### Notifications Panel

```tsx
function NotificationsPanel() {
  const { setOverlayOpen } = useShell();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOverlayOpen(open);
  }, [open, setOverlayOpen]);

  // Your notifications implementation
}
```

### Language Toggle

```tsx
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

<AppShell
  onLanguageToggle={() => {
    const currentLocale = Cookies.get('locale') || 'ar';
    const newLocale = currentLocale === 'ar' ? 'en' : 'ar';
    Cookies.set('locale', newLocale);
    router.refresh();
  }}
  // ...
/>
```

---

## 📱 Mobile Considerations

### Safe Area Insets

The shell automatically handles safe area insets for iOS devices. No additional work needed!

### Bottom Nav Items

Keep it to 4 regular items + 1 elevated center action (max 5 total).

### Drawer Menu

Secondary items (Settings, Help) automatically go into the hamburger drawer on mobile.

---

## ♿ Accessibility Checklist

- ✅ All interactive elements have accessible names
- ✅ Focus rings on all focusable elements
- ✅ Keyboard shortcuts (⌘K for search, Esc to close)
- ✅ Screen reader landmarks
- ✅ RTL support with logical properties
- ✅ Color contrast ≥ 4.5:1
- ✅ Reduced motion support

---

## 🐛 Troubleshooting

### Shell elements visible above modal

Make sure you're calling `setOverlayOpen(true)` when opening modals:

```tsx
const { setOverlayOpen } = useShell();

useEffect(() => {
  setOverlayOpen(true);
  return () => setOverlayOpen(false);
}, []);
```

### Sidebar not collapsing

Check that you're using the shell context:

```tsx
import { useShell } from '@/components/shell';

const { state, toggleSidebar } = useShell();
```

### RTL not working

Ensure your user data includes Arabic names, or manually set the locale:

```tsx
<ShellProvider initialLocale="ar">
  {/* Your app */}
</ShellProvider>
```

### Build errors

Make sure all dependencies are installed:

```bash
npm install framer-motion lucide-react
```

---

## 📊 Performance Tips

1. **Lazy load modals** — Don't render until needed
2. **Memoize callbacks** — Use `useCallback` for shell handlers
3. **Optimize images** — Use Next.js Image component for logos
4. **Reduce motion** — Shell respects `prefers-reduced-motion`

---

## 🎁 What's Included

- ✅ Desktop topbar with glassmorphism
- ✅ Desktop sidebar with collapse
- ✅ Mobile topbar
- ✅ Mobile bottom nav with elevated center action
- ✅ Mobile drawer menu
- ✅ Current Class widget
- ✅ Scrim overlay system
- ✅ RTL support
- ✅ Accessibility features
- ✅ Design tokens
- ✅ TypeScript types
- ✅ Demo page

---

## 📚 Next Steps

1. ✅ Integrate shell into dashboard layout
2. ⬜ Connect to your schedule system for Current Class
3. ⬜ Build command palette for search
4. ⬜ Add notifications system
5. ⬜ Customize brand colors
6. ⬜ Add your logo
7. ⬜ Test on mobile devices
8. ⬜ Test with screen readers
9. ⬜ Test RTL mode
10. ⬜ Deploy and celebrate! 🎉

---

**Questions?** Check `docs/SHELL_SYSTEM.md` for full documentation.
