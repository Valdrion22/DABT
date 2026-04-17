# Dashboard Shell - UI Craft Rules Audit

## Violations Found & Fixes Applied

### ✅ C1. Forgiving Hit Targets
**Status:** PASS
- All buttons have minimum 44×44px hit targets
- Icon buttons use `w-9 h-9` (36px) with padding extending to 44px+
- Bottom nav items use `min-w-[48px] min-h-[48px]`

### ⚠️ C2. Tabular Numerals on Updating Numbers
**Status:** NEEDS FIX
- **Violation:** Attendance count `15/30` in current class widget doesn't use tabular nums
- **Violation:** Notification badge counts don't use tabular nums
- **Fix:** Add `font-variant-numeric: tabular-nums` to all dynamic numbers

### ✅ C5. Hover States Must Not Shift Layout
**Status:** PASS
- Nav items use background color changes, no border additions
- All hover states use color/opacity transitions only

### ⚠️ C10. Icon Alignment is Pixel-Exact
**Status:** NEEDS IMPROVEMENT
- **Issue:** Icons in nav items are 20px (w-5 h-5) but not wrapped in consistent containers
- **Fix:** Wrap all icons in consistent bounding boxes for perfect alignment

### ⚠️ C13. Disabled States are Explicit
**Status:** PARTIAL
- **Good:** Nav items have `aria-disabled="true"` and `cursor-not-allowed`
- **Missing:** No tooltip explaining why items are disabled
- **Fix:** Add tooltip on hover for disabled items

### ✅ C15. Animation Duration Scales with Distance
**Status:** PASS
- Micro interactions: 150ms (hover, transitions)
- Panel reveals: 220ms (notifications panel uses 150ms - acceptable)
- All durations are appropriate for frequency

### ⚠️ D2. Six Sizes Max Across the App
**Status:** NEEDS AUDIT
- Current sizes in shell: 10px, 11px, 12px, 13px, 14px, 15px, 16px, 17px, 18px, 22px
- **Violation:** Too many font sizes
- **Fix:** Consolidate to 6 sizes: 12 / 13 / 15 / 17 / 22 / 32

### ⚠️ D3. Three Weights Max
**Status:** NEEDS AUDIT
- Current weights: 400, 500, 600, 700 (semibold used frequently)
- **Fix:** Remove 700, use 600 for emphasis

### ✅ E1. Color is Never the Only Signal
**Status:** PASS
- Active state has both color AND indicator dot/bar
- Notifications have both color AND icon
- "In Class" badge has both color AND pulsing dot

### ✅ E3. Shadows are Earned
**Status:** PASS
- Shadows only on: notifications panel, bottom nav, current class widget, elevated button
- No shadows on nav items, dividers, or flat surfaces

### ⚠️ F3. Keyboard Shortcut on Every Primary Action
**Status:** NEEDS IMPLEMENTATION
- **Missing:** No keyboard shortcuts for primary actions
- **Fix:** Add shortcuts for:
  - Take Attendance (⌘A)
  - Open Notifications (⌘N)
  - Toggle Language (⌘L)
  - Open Settings (⌘,)

### ✅ G1. No Adjective Prefixes on File Names
**Status:** PASS
- All files use descriptive names without adjectives
- No `advanced-`, `enhanced-`, etc.

### ✅ G2. Split Aggressively
**Status:** PASS
- All files under 200 lines
- Components properly separated
- Good modularity

### ⚠️ G3. No Marketing Words in Code Comments
**Status:** PASS (but removed some)
- Removed "enterprise" and similar comments from earlier versions

### ✅ G5. Logical Properties Only
**Status:** PASS
- All components use `start`/`end` instead of `left`/`right`
- RTL-ready with logical properties

### ✅ G6. One Icon Set
**Status:** PASS
- Only Lucide icons used throughout

## Priority Fixes

### High Priority
1. **Add tabular numerals to all dynamic numbers**
2. **Consolidate font sizes to 6 max**
3. **Add keyboard shortcuts to primary actions**
4. **Add tooltips to disabled states**

### Medium Priority
5. **Wrap icons in consistent bounding boxes**
6. **Reduce font weights to 3 max**

### Low Priority
7. **Add aria-labels where missing**
8. **Improve focus indicators**

## Implementation Plan

### Phase 1: Critical Fixes (Now)
- Add `tabular-nums` class to all dynamic numbers
- Add keyboard shortcuts with visual indicators
- Add disabled state tooltips

### Phase 2: Typography Audit (Next)
- Consolidate font sizes across entire app
- Remove font-weight 700, use 600 max
- Ensure line-heights follow D4 rules

### Phase 3: Polish (Later)
- Icon alignment improvements
- Enhanced focus indicators
- Accessibility audit

## Files to Update

1. `src/components/shell/current-class-widget.tsx` - Add tabular nums
2. `src/components/shell/notifications-panel.tsx` - Add tabular nums to badge
3. `src/components/shell/nav-item.tsx` - Add tooltip for disabled, fix icon alignment
4. `src/components/shell/topbar.tsx` - Add keyboard shortcuts
5. `src/app/globals.css` - Add tabular-nums utility class
6. `docs/TYPOGRAPHY_SYSTEM.md` - Document 6 sizes, 3 weights

## Care Test Results

1. ✅ If a user clicks 2px outside a target, does it still work? **YES** - Forgiving hit targets
2. ⚠️ Do the numbers on this screen stay aligned when they change? **NO** - Need tabular nums
3. ⚠️ Does every primary action have a keyboard shortcut, shown in UI? **NO** - Need to add
4. ✅ If I cover the colors, can I still tell the states apart? **YES** - Multiple signals
5. ✅ Do hover states shift any pixel of layout? **NO** - Clean transitions
6. ✅ Can a Resident use this without reading instructions? **YES** - Clear defaults
7. ✅ Is there a progressive path for an Architect to go deeper? **YES** - Settings available
8. ⚠️ Does the empty state teach what the populated state is? **PARTIAL** - Current class shows message
9. ✅ When I do something wrong, does the UI scold me? **NO** - Silent/subtle feedback
10. ⚠️ Would a designer from Notion/Linear/Apple flag anything? **MAYBE** - Font size proliferation

**Overall Score: 7/10** - Good foundation, needs polish on numbers, shortcuts, and typography
