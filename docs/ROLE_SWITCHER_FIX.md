# Role Switcher Fix - Applied Changes

## Problem
- `window.__dabt` was undefined
- Role switcher button not responding to clicks
- Dev mode check failing

## Root Cause
`process.env.NODE_ENV` is evaluated at build time in Next.js, and the check was happening before the component mounted on the client side.

## Changes Applied

### 1. Auth Context (`apps/web/src/lib/contexts/auth-context.tsx`)

**Added client-side dev mode check:**
```typescript
// Check both build-time and runtime for dev mode
const DEV_MODE = process.env.NODE_ENV === 'development' || 
                 (typeof window !== 'undefined' && window.location.hostname === 'localhost');
```

**Enhanced window.__dabt initialization with logging:**
```typescript
useEffect(() => {
  if (typeof window === 'undefined') return;

  // Force enable in development
  const isDev = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
  
  if (!isDev) return;

  console.log('[Dabt Dev] Initializing window.__dabt helpers...');

  (window as unknown as Record<string, unknown>)['__dabt'] = {
    setRole,
    getRole: () => activeRole,
    roles: ALL_ROLES,
    help() { /* ... */ },
  };

  console.log('[Dabt Dev] Role switcher ready. Type window.__dabt.help() for commands.');
}, [setRole, activeRole]);
```

### 2. Role Switcher Component (`apps/web/src/components/dev/role-switcher.tsx`)

**Added client-side dev mode state:**
```typescript
const [isDev, setIsDev] = useState(false);

useEffect(() => {
  setMounted(true);
  // Check dev mode on client side
  const devMode = process.env.NODE_ENV === 'development' || 
                  window.location.hostname === 'localhost';
  setIsDev(devMode);
  console.log('[DevRoleSwitcher] Mounted. Dev mode:', devMode);
}, []);
```

**Added debug logging for clicks:**
```typescript
const handleRoleClick = (role: AppRole) => {
  console.log('[DevRoleSwitcher] Changing role to:', role);
  setRole(role);
  setOpen(false);
};

const handleToggle = () => {
  console.log('[DevRoleSwitcher] Toggle clicked, current open:', open);
  setOpen(o => !o);
};
```

**Updated render condition:**
```typescript
if (!isDev || !mounted) return null;
```

### 3. Created Debug Pages

**Test Page:** `/test-role-switcher`
- Simple page with instructions
- No other UI elements
- Console command examples

**Debug Page:** `/debug-role-switcher`
- Shows environment diagnostics
- Displays auth context state
- Shows window.__dabt status
- Provides troubleshooting steps

## How to Test

### Step 1: Open Debug Page
```
https://localhost:3000/debug-role-switcher
```

### Step 2: Check Console
Open browser DevTools (F12) and look for:
```
[Dabt Dev] Initializing window.__dabt helpers...
[Dabt Dev] Role switcher ready. Type window.__dabt.help() for commands.
[DevRoleSwitcher] Mounted. Dev mode: true
```

### Step 3: Test window.__dabt
In console:
```javascript
window.__dabt.help()
window.__dabt.getRole()
window.__dabt.setRole('principal')
```

### Step 4: Test UI Button
1. Look for floating button in bottom-right
2. Click it
3. Check console for: `[DevRoleSwitcher] Toggle clicked, current open: false`
4. Dropdown should appear
5. Click a role
6. Check console for: `[DevRoleSwitcher] Changing role to: [role]`

## Expected Console Output

When page loads:
```
[Dabt Dev] Initializing window.__dabt helpers...
[Dabt Dev] Role switcher ready. Type window.__dabt.help() for commands.
[DevRoleSwitcher] Mounted. Dev mode: true
```

When clicking button:
```
[DevRoleSwitcher] Toggle clicked, current open: false
```

When selecting role:
```
[DevRoleSwitcher] Changing role to: principal
[Dabt Dev] Role → principal
```

## Troubleshooting

### If window.__dabt is still undefined:

1. **Check console for initialization log:**
   - Should see: `[Dabt Dev] Initializing window.__dabt helpers...`
   - If missing: AuthProvider useEffect not running

2. **Check hostname:**
   ```javascript
   console.log(window.location.hostname)
   // Should be: "localhost"
   ```

3. **Force check:**
   ```javascript
   console.log('NODE_ENV:', process.env.NODE_ENV)
   console.log('Hostname:', window.location.hostname)
   console.log('Is Dev:', process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost')
   ```

### If button not visible:

1. **Check mount log:**
   - Should see: `[DevRoleSwitcher] Mounted. Dev mode: true`
   - If `Dev mode: false`: Dev mode check failing

2. **Check element in DOM:**
   ```javascript
   document.querySelector('[style*="bottom: 20px"]')
   // Should return the button element
   ```

3. **Check z-index:**
   ```javascript
   const btn = document.querySelector('[style*="bottom: 20px"]')
   console.log(window.getComputedStyle(btn).zIndex)
   // Should be: "9999"
   ```

### If button visible but not clickable:

1. **Check pointer events:**
   ```javascript
   const btn = document.querySelector('[style*="bottom: 20px"]')
   console.log(window.getComputedStyle(btn).pointerEvents)
   // Should be: "auto"
   ```

2. **Check for overlays:**
   ```javascript
   const btn = document.querySelector('[style*="bottom: 20px"]')
   console.log(btn.getBoundingClientRect())
   // Should show position on screen
   ```

3. **Try clicking programmatically:**
   ```javascript
   const btn = document.querySelector('[style*="bottom: 20px"]')
   btn.click()
   // Should see console log
   ```

## Files Modified

1. `apps/web/src/lib/contexts/auth-context.tsx`
2. `apps/web/src/components/dev/role-switcher.tsx`

## Files Created

1. `apps/web/src/app/test-role-switcher/page.tsx`
2. `apps/web/src/app/debug-role-switcher/page.tsx`
3. `apps/web/docs/DEV_MODE_SWITCHER_GUIDE.md`
4. `apps/web/docs/ROLE_SWITCHER_TESTING.md`
5. `apps/web/docs/ROLE_SWITCHER_FIX.md` (this file)

## Next Steps

1. Open `https://localhost:3000/debug-role-switcher`
2. Check all diagnostics are green
3. Open browser console
4. Try `window.__dabt.help()`
5. Click the floating button
6. Report any errors you see

---

**Status:** ✅ Changes Applied
**Last Updated:** 2026-04-04
**Dev Server:** Running on https://localhost:3000
