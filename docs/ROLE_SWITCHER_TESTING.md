# Role Switcher Testing Guide

## ✅ Changes Applied

1. Added debug console logs to track clicks
2. Added `pointerEvents: 'auto'` to ensure clicks work
3. Added `type="button"` to prevent form submission
4. Added click-outside handler to close dropdown
5. Added `cursor-pointer` class for visual feedback
6. Created test page at `/test-role-switcher`

## 🧪 How to Test

### Step 1: Open the App
```
https://localhost:3000
```

### Step 2: Open Browser DevTools
Press `F12` or right-click → Inspect

### Step 3: Look for the Button
- Bottom-right corner of the screen
- White pill-shaped button
- Shows "Dev" + Eye icon + Current role badge

### Step 4: Click the Button
- Click anywhere on the button
- Check console for: `[DevRoleSwitcher] Toggle clicked, current open: false`
- Dropdown should appear above the button

### Step 5: Select a Role
- Click any role in the dropdown
- Check console for: `[DevRoleSwitcher] Changing role to: [role]`
- Dropdown should close
- Button should update to show new role

## 🔍 Troubleshooting

### Button Not Visible
**Check:**
```javascript
// In browser console
console.log('NODE_ENV:', process.env.NODE_ENV)
// Should show: "development"
```

**Fix:** Make sure you're running `npm run dev`, not a production build

### Button Visible But Click Does Nothing
**Check console for errors:**
1. Open DevTools (F12)
2. Go to Console tab
3. Click the button
4. Look for any red error messages

**Common issues:**
- JavaScript error preventing click handler
- Z-index conflict with another element
- Pointer events blocked by overlay

**Try console command instead:**
```javascript
window.__dabt.setRole('principal')
```

### Dropdown Opens But Role Doesn't Change
**Check:**
```javascript
// In console
window.__dabt.getRole()
// Should show current role

window.__dabt.setRole('principal')
// Should change role

window.__dabt.getRole()
// Should show 'principal'
```

**If console commands work but UI doesn't:**
- There's an issue with the click handler
- Check browser console for errors

### Button Appears Behind Other Elements
**Check z-index:**
The button has `z-index: 9999` which should be highest.

**If still hidden:**
```javascript
// In console, find the element
const btn = document.querySelector('[class*="fixed bottom-5 right-5"]')
console.log(window.getComputedStyle(btn).zIndex)
// Should show: "9999"
```

## 📍 Test Page

Visit the dedicated test page:
```
https://localhost:3000/test-role-switcher
```

This page has:
- Clear instructions
- Console command examples
- Troubleshooting tips
- No other UI elements that might interfere

## 🎯 Expected Behavior

### When Clicking Button:
1. Console log: `[DevRoleSwitcher] Toggle clicked, current open: false`
2. Dropdown appears with smooth animation
3. Chevron icon rotates 180°
4. Button remains in place

### When Selecting Role:
1. Console log: `[DevRoleSwitcher] Changing role to: [role]`
2. Console log: `[Dabt Dev] Role → [role]` (from auth context)
3. Dropdown closes immediately
4. Button updates to show new role color/label
5. Page content updates to reflect new role permissions

### When Clicking Outside:
1. Dropdown closes
2. No console logs
3. Button returns to normal state

## 🐛 Debug Mode

If nothing works, add this to your browser console:

```javascript
// Force open the dropdown
const switcher = document.querySelector('[class*="fixed bottom-5 right-5"]');
if (switcher) {
  console.log('Found switcher:', switcher);
  console.log('Computed styles:', window.getComputedStyle(switcher));
  console.log('Bounding rect:', switcher.getBoundingClientRect());
} else {
  console.error('Switcher not found!');
}

// Check if component is mounted
console.log('Auth context:', window.__dabt);
```

## ✨ Success Criteria

- [ ] Button visible in bottom-right corner
- [ ] Clicking button opens dropdown
- [ ] Console shows debug logs
- [ ] Selecting role changes the view
- [ ] Button updates to show new role
- [ ] Clicking outside closes dropdown
- [ ] Hover effects work (scale animation)
- [ ] All 5 roles are selectable

## 📝 Notes

- Component only renders in development mode
- Role persists in localStorage
- Console helpers available via `window.__dabt`
- Click-outside uses mousedown event (not click)
- Dropdown positioned absolutely above button

---

**Last Updated:** 2026-04-04
**Status:** Ready for testing
