# Mobile Viewport Shrinking Fix

## Problem
On mobile devices, wizard steps and other full-screen pages were shrinking when:
- The mobile keyboard appeared
- The search bar was active
- The browser address bar showed/hid during scrolling
- The viewport changed dynamically

This caused content to not fill the entire screen, leaving white space and a poor user experience.

## Root Causes
1. **Static viewport units**: Using `min-h-screen` (100vh) doesn't account for dynamic browser chrome
2. **No safe area support**: Mobile devices with notches and home indicators need safe area insets
3. **Fixed positioning issues**: Fixed elements (like wizard footers) didn't account for keyboard appearance
4. **Viewport meta tag**: Missing `viewport-fit=cover` for proper safe area handling

## Solutions Implemented

### 1. Dynamic Viewport Height (100dvh)
Replaced all `min-h-screen` with `min-h-[100dvh]` in wizard components:
- `src/features/shared/wizard/components/wizard-layout.tsx`
- `src/features/exits/components/wizard/shared-layout.tsx`
- `src/features/behavior/components/wizard/shared-layout.tsx`
- `src/components/shell/app-shell.tsx`

The `dvh` unit (dynamic viewport height) automatically adjusts to the actual visible viewport.

### 2. CSS Custom Property Fallback
Created a JavaScript utility that sets a `--vh` CSS custom property:
- `src/lib/utils/viewport-fix.ts` - Calculates and updates viewport height
- `src/components/viewport-fix.tsx` - React component that initializes the fix
- Added to root layout in `src/app/layout.tsx`

This provides a fallback for browsers that don't support `dvh` units.

### 3. Safe Area Insets
Added support for device safe areas (notches, home indicators):
- Updated `src/app/layout.tsx` with `viewportFit: 'cover'`
- Added safe area utilities in `src/app/globals.css`:
  - `.pb-safe`, `.pt-safe`, `.pl-safe`, `.pr-safe`
- Updated wizard footer to use safe area padding

### 4. Flexible Layout Structure
Modified wizard layout to use flexbox:
```tsx
<main className="relative pt-32 pb-32 px-4 min-h-[100dvh] flex flex-col">
  <div className="mx-auto max-w-3xl w-full flex-1 flex flex-col">
    {/* Content fills available space */}
  </div>
</main>
```

### 5. Responsive Scrollable Areas
Updated step components with dynamic max-height:
```tsx
style={{
  maxHeight: 'calc(100dvh - 600px)',
  minHeight: '200px',
}}
```

This ensures scrollable areas adapt to the actual viewport height.

### 6. Global CSS Improvements
Added to `src/app/globals.css`:
```css
/* Mobile viewport height fix */
@supports (height: 100dvh) {
  html, body {
    height: 100dvh;
  }
}

@media (max-width: 768px) {
  html {
    height: -webkit-fill-available;
  }
  
  body {
    min-height: 100vh;
    min-height: -webkit-fill-available;
    min-height: 100dvh;
  }
  
  .min-h-screen-mobile {
    min-height: calc(var(--vh, 1vh) * 100);
  }
}
```

## Files Modified

### Core Layout
- `src/app/layout.tsx` - Added viewport-fit and ViewportFix component
- `src/app/globals.css` - Added mobile viewport CSS fixes

### New Files
- `src/lib/utils/viewport-fix.ts` - Viewport height calculation utility
- `src/components/viewport-fix.tsx` - React component wrapper

### Wizard Components
- `src/features/shared/wizard/components/wizard-layout.tsx` - Dynamic viewport height
- `src/features/shared/wizard/components/wizard-footer.tsx` - Safe area support
- `src/features/exits/components/wizard/shared-layout.tsx` - Dynamic viewport height
- `src/features/behavior/components/wizard/shared-layout.tsx` - Dynamic viewport height
- `src/features/exits/components/wizard/step-1-student.tsx` - Responsive scrollable area

### Shell Components
- `src/components/shell/app-shell.tsx` - Dynamic viewport height

## Browser Support

### Modern Browsers (Preferred)
- Chrome 108+
- Safari 15.4+
- Firefox 110+
- Edge 108+

Uses `100dvh` units for automatic viewport adjustment.

### Legacy Browsers (Fallback)
- All browsers with JavaScript enabled

Uses custom `--vh` property calculated via JavaScript.

### iOS Safari Specific
- Handles visual viewport changes
- Supports safe area insets
- Uses `-webkit-fill-available` fallback

## Testing Checklist

Test on mobile devices:
- [ ] Exit wizard steps fill entire screen
- [ ] Behavior wizard steps fill entire screen
- [ ] No white space when keyboard appears
- [ ] No white space when search bar is active
- [ ] Scrollable areas work properly
- [ ] Footer stays at bottom with safe area padding
- [ ] Works on devices with notches (iPhone X+)
- [ ] Works on devices with home indicators
- [ ] Landscape orientation works correctly
- [ ] Rotating device updates viewport properly

## Performance Impact

Minimal performance impact:
- JavaScript runs only on mount and viewport changes
- CSS uses hardware-accelerated properties
- No layout thrashing or reflows
- Event listeners properly cleaned up

## Future Improvements

1. Consider using `@container` queries for component-level responsiveness
2. Add viewport height debugging tool for development
3. Create reusable viewport-aware layout components
4. Add unit tests for viewport calculations

## References

- [CSS Values and Units Module Level 4 - Viewport-percentage lengths](https://www.w3.org/TR/css-values-4/#viewport-relative-lengths)
- [Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API)
- [Safe Area Insets](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
