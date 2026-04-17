# Dev Mode Role Switcher Guide

## Overview

The Dev Mode Role Switcher is a floating UI component that appears in the bottom-right corner of the screen during development. It allows you to instantly switch between different user roles (Teacher, Principal, Student Affairs, Yard Supervisor, Parent) to test role-specific features.

## Features

✅ **Already Implemented and Working**

- Floating pill button in bottom-right corner
- Click to open dropdown with all available roles
- Visual indicators (colored dots and badges) for each role
- Persists selected role in localStorage
- Only visible in development mode
- Console helpers via `window.__dabt`

## How to Use

### Visual UI (Recommended)

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Look for the floating button** in the bottom-right corner:
   - Shows "Dev" label with an eye icon
   - Displays current role with colored badge
   - Has a chevron icon indicating it's clickable

3. **Click the button** to open the role selector dropdown

4. **Select a role** from the list:
   - Teacher (Purple)
   - Principal (Blue)
   - Student Affairs (Cyan)
   - Yard Supervisor (Green)
   - Parent (Yellow)

5. **The app immediately updates** to show that role's view

### Console Commands (Alternative)

Open browser DevTools console and use:

```javascript
// View available commands
window.__dabt.help()

// Switch to different roles
window.__dabt.setRole('teacher')
window.__dabt.setRole('principal')
window.__dabt.setRole('student_affairs')
window.__dabt.setRole('yard_supervisor')
window.__dabt.setRole('parent')

// Check current role
window.__dabt.getRole()

// List all available roles
window.__dabt.roles
```

## Role Details

### Teacher (Purple)
- **Name:** أحمد المعلم
- **Email:** teacher@school.om
- **Access:** Attendance scanning, exit requests, student lists

### Principal (Blue)
- **Name:** محمد المدير
- **Email:** principal@school.om
- **Access:** Full dashboard, intelligence briefings, all reports

### Student Affairs (Cyan)
- **Name:** سارة شؤون الطلاب
- **Email:** affairs@school.om
- **Access:** Student records, behavior management, reports

### Yard Supervisor (Green)
- **Name:** خالد المراقب
- **Email:** yard@school.om
- **Access:** Exit monitoring, yard supervision

### Parent (Yellow)
- **Name:** والد الطالب
- **Email:** parent@school.om
- **Access:** Child's attendance, notifications, limited reports

## Technical Implementation

### Component Location
```
apps/web/src/components/dev/role-switcher.tsx
```

### Integration
The component is automatically included in the app via the Providers component:

```typescript
// apps/web/src/app/providers.tsx
import { DevRoleSwitcher } from "@/components/dev/role-switcher";

export function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      {children}
      <DevRoleSwitcher />
    </AuthProvider>
  );
}
```

### Auth Context
Role switching is managed by the AuthContext:

```typescript
// apps/web/src/lib/contexts/auth-context.tsx
const { session, setRole } = useAuth();

// Switch role programmatically
setRole('principal');
```

### Persistence
Selected role is saved to localStorage:
```javascript
localStorage.getItem('dabt_dev_role') // Read
localStorage.setItem('dabt_dev_role', 'teacher') // Write
```

## Styling

The component uses inline styles for precise control:

- **Position:** Fixed bottom-right (bottom: 20px, right: 20px)
- **Z-index:** 9999 (always on top)
- **Background:** Frosted glass effect with blur
- **Shadow:** Multi-layer shadow for depth
- **Animation:** Smooth scale on hover/click
- **Colors:** Role-specific color coding

## Production Behavior

In production (`NODE_ENV === 'production'`):
- Component returns `null` (not rendered)
- Console helpers are not exposed
- Real Supabase authentication is used instead

## Troubleshooting

### Component Not Visible
1. Check you're in development mode: `process.env.NODE_ENV === 'development'`
2. Verify the component is imported in `apps/web/src/app/providers.tsx`
3. Check browser console for errors

### Role Not Switching
1. Open DevTools console
2. Check for errors when clicking
3. Verify localStorage is enabled
4. Try using console command: `window.__dabt.setRole('teacher')`

### Dropdown Not Opening
1. Check z-index conflicts with other components
2. Verify click handler is attached
3. Check for JavaScript errors in console

## Testing Different Roles

### Test Scenario: Dashboard Access

1. **Switch to Teacher:**
   - Should see: Attendance scanner, class list, basic stats
   - Should NOT see: Intelligence briefings, full reports

2. **Switch to Principal:**
   - Should see: Full dashboard, all reports, intelligence
   - Should see: Risk scores, alerts, analytics

3. **Switch to Parent:**
   - Should see: Only their child's information
   - Should NOT see: Other students, school-wide data

### Test Scenario: Scanner Access

1. **Switch to Teacher:**
   - Scanner should be fully functional
   - Can take attendance, manage exits

2. **Switch to Yard Supervisor:**
   - Scanner focused on exit monitoring
   - Limited attendance features

3. **Switch to Parent:**
   - No scanner access (should redirect or show error)

## Development Workflow

### Recommended Testing Flow

1. Start with **Teacher** role (default)
2. Test core attendance features
3. Switch to **Principal** to verify dashboard
4. Switch to **Parent** to test limited access
5. Switch to **Student Affairs** for behavior features
6. Switch to **Yard Supervisor** for exit monitoring

### Quick Role Switching

For rapid testing, use keyboard shortcuts (if implemented) or console:

```javascript
// Quick switch macro
const roles = ['teacher', 'principal', 'student_affairs', 'yard_supervisor', 'parent'];
let currentIndex = 0;

function nextRole() {
  currentIndex = (currentIndex + 1) % roles.length;
  window.__dabt.setRole(roles[currentIndex]);
}

// Call nextRole() to cycle through roles
```

## Future Enhancements

Potential improvements:
- [ ] Keyboard shortcut (e.g., Ctrl+Shift+R)
- [ ] Role-specific mock data presets
- [ ] Quick role history (last 3 roles)
- [ ] Role-specific feature flags
- [ ] Export/import role configurations

## Related Documentation

- [Auth Context](../src/lib/contexts/auth-context.tsx)
- [User Types](../src/lib/types/user.ts)
- [Routes & Permissions](../src/lib/constants/routes.ts)

---

**Status:** ✅ Fully Implemented and Working

**Last Updated:** 2026-04-04
