---
inclusion: auto
---

# 📐 UI Geometry & Spawn Math — Positioning Rules

Mathematical rules for where things appear, how they space, how they collide with edges, and how they animate in. Pair this with `ui-craft-rules.md`.

Apply to every floating, stacking, or anchored surface in Dabt — toasts, dropdowns, tooltips, popovers, sheets, modals, menus, submenus, notification badges, overlays.

**Every number here is a token, not a magic number.** Define once in tokens.css, reference everywhere.

## 🔢 Base Constants (tokens — define once, use always)

```css
/* Gaps between a floating surface and its anchor */
--gap-tooltip:     6px    /* tooltip → trigger */
--gap-popover:     8px    /* dropdown / popover → trigger */
--gap-submenu:     2px    /* submenu → parent menu (they touch) */
--gap-toast:       12px   /* toast → toast (stack spacing) */
--gap-sheet:       0px    /* sheet sits flush to viewport edge */

/* Safe margin from viewport edges (no floating surface may cross this) */
--safe-viewport:   16px   /* desktop */
--safe-viewport-mobile: 12px

/* Arrow / caret on tooltips & popovers */
--arrow-size:      8px    /* equilateral triangle side */
--arrow-inset:     12px   /* min distance from arrow tip to panel corner */

/* Floating surface size constraints */
--panel-min-width:  180px
--panel-max-width:  min(320px, calc(100vw - 2 * var(--safe-viewport)))
--panel-max-height: min(440px, calc(100vh - 2 * var(--safe-viewport)))

/* Modal */
--modal-max-width:  min(560px, 92vw)
--modal-max-height: min(85vh, calc(100vh - 2 * 10vh))
--modal-top-offset: 10vh    /* never glued to topbar */

/* Toast stack */
--toast-max-visible: 3
--toast-width:       min(400px, calc(100vw - 2 * var(--safe-viewport)))

/* Notification dot / badge */
--dot-size:        8px
--badge-min-size:  18px    /* for count badges */
--badge-radius:    999px
--badge-offset:    -2px    /* how far it overlaps the anchor */

/* Touch targets */
--target-min:      44px
--target-dense:    36px    /* only on desktop with mouse input */
--target-gap:      8px     /* min gap between adjacent targets */
```

## 🎯 1. Anchor-Based Positioning (dropdowns, popovers, tooltips)

### 1.1 Default placement axis
Floating surface appears **below** its trigger (above for bottom-of-viewport triggers). Centered horizontally on the trigger's center unless an edge collision forces alignment.

**Preferred order of placements:**
```
bottom-start → bottom-end → top-start → top-end → right-start → left-start
```

### 1.2 Gap formula
The gap between the trigger's edge and the panel's edge is always one of `--gap-tooltip`, `--gap-popover`, or `--gap-submenu`. Never a free-hand number.

```javascript
panelTop = triggerBottom + GAP_POPOVER;   // when below
panelTop = triggerTop - panelHeight - GAP_POPOVER;  // when above
```

### 1.3 Alignment
Horizontal alignment follows this rule, in order:

1. **Start-aligned** (LTR: left edges match; RTL: right edges match) — default
2. **End-aligned** if start-alignment would cause right-edge overflow
3. **Center-aligned** only if trigger width < panel width AND neither start nor end fits

Vertical alignment for side-placed panels: start-aligned to trigger top.

### 1.4 Collision handling (flip then shift)
If the panel overflows the viewport:

1. **Flip** to the opposite axis first (bottom → top, right → left). Cheap.
2. If still overflowing after flip, **shift** the panel along its cross-axis by the overflow amount, keeping it inside `--safe-viewport`. Track the shift so the arrow (if any) re-aligns to the trigger center — not the panel center.
3. If still overflowing on the main axis, **shrink** by setting max-height to `availableSpace - 2 * --safe-viewport`. Never let the panel itself cross the safe margin.

**Reject if:** a panel renders with any edge inside `--safe-viewport` of the viewport edge.

### 1.5 Arrow math (when a panel has a pointing arrow)
The arrow tip must point at the trigger's center, clamped so the arrow base stays at least `--arrow-inset` from either panel corner.

```javascript
arrowOffset = clamp(
  triggerCenter - panelStart,
  ARROW_INSET,
  panelWidth - ARROW_INSET
);
```

If `triggerCenter` after clamping no longer lines up, the arrow shifts to the clamp limit and the panel visually "points" to the edge of the trigger. That's the correct behavior — never move the panel to make the arrow centered.

## 🧩 2. Submenu Triangle Math (the Notion rule)

When the user's cursor is hovering a menu item with a submenu, moving the cursor diagonally toward the submenu must not close the submenu — even if that motion briefly exits the parent item's bounding box.

### 2.1 The triangle
At submenu-open time, capture the cursor's current position P. Build a triangle with vertices:
- **P** (cursor at moment of open)
- **S1** = top-near-corner of the submenu panel
- **S2** = bottom-near-corner of the submenu panel

### 2.2 The rule
On each `pointermove`:
- If the new pointer position is **inside this triangle**, the submenu stays open (even if the pointer is outside the parent item). Do not re-arm the close timer.
- If the pointer **leaves the triangle**, start a close timer of 120ms. If the pointer re-enters the parent item or the submenu before the timer fires, cancel the close.

### 2.3 Timer fallback
If the user stops moving but is outside both the parent item and the submenu for 300ms, close anyway. Prevents "sticky" submenus.

### 2.4 Re-arm
The triangle is recalculated whenever the submenu's position or size changes (e.g., resize, content change).

**Reject if:** a user moves their cursor from a menu item diagonally toward its submenu and the submenu closes.

## 🔔 3. Notification / Toast Stack Math

### 3.1 Spawn position
- **Desktop:** bottom-end by default (LTR: bottom-right; RTL: bottom-left), inset by `--safe-viewport` from both edges
- **Mobile:** top centered, inset by `--safe-viewport-mobile + topbar height`, so toasts don't collide with the topbar

### 3.2 Stack direction
Newer toasts push older toasts away from the entry edge. If new toasts come from the bottom, older toasts move up.

```javascript
// Toast N position (newest = 0):
bottom = SAFE + Σ(toastHeight_i + GAP_TOAST) for i in [0..N-1]
```

### 3.3 Max visible
Only `--toast-max-visible` (3) toasts render simultaneously. Older toasts collapse into a "+N more" indicator on the furthest toast from the entry edge. Clicking it reveals the queue (opens a sheet listing them).

### 3.4 Dismiss animation
Exit on the same axis they entered, translated by the full toast width plus `--gap-toast`.

Remaining toasts close the vacated space with a spring translation (220ms, spring `{stiffness: 380, damping: 28}`).

Never resize a toast during dismissal — its own height stays fixed until it's removed from the DOM.

### 3.5 Auto-dismiss durations (by content type)
- **Success:** 3000ms
- **Info:** 4000ms
- **Warning:** 5000ms
- **Error:** no auto-dismiss — requires explicit user action

Hover on any toast → pause the countdown. Resume on pointer leave.

### 3.6 Z-index
Toasts always at `--z-toast` (1100), above modals. Only tooltips (1200) go higher.

## 🎴 4. Modal & Dialog Math

### 4.1 Center formula
Modals are centered horizontally AND vertically within the viewport, with two constraints:
- `max-height: --modal-max-height`
- `top` clamped so there's at least `--modal-top-offset` (10vh) above it — on tall viewports

```javascript
modalTop = max(MODAL_TOP_OFFSET, (viewportHeight - modalHeight) / 2);
```

This prevents the "glued to topbar" bug.

### 4.2 Scrim
Always full viewport, rendered at `--z-overlay` (900), background `rgba(11,11,15,0.48)` with `backdrop-filter: blur(4px) saturate(140%)`.

No opacity transitions faster than 180ms (scrim snapping in looks aggressive).

### 4.3 Body scroll lock
When a modal opens, add `overflow: hidden` to `<body>` AND compensate with `padding-inline-end: var(--scrollbar-width)` to prevent layout shift.

Measure scrollbar width once at mount, cache it.

### 4.4 Keyboard behavior
- **Esc** closes (unless the modal is a destructive confirm and the close would lose work — then require the explicit Cancel button)
- **Focus trap:** Tab cycles inside the modal. First Tab focuses the first focusable element; Shift+Tab from the first focusable wraps to the last
- **On open:** focus moves to the first input, or if none, to the Close button
- **On close:** focus returns to the element that opened the modal

### 4.5 Small-viewport behavior (<= 480px)
Modals convert to bottom sheets. They attach to the viewport bottom with:
- `border-radius: 20px 20px 0 0`
- `max-height: 90vh`
- Drag handle (36×4, `--text-tertiary`, 8px above the content)
- Swipe-down-to-dismiss gesture (threshold: 120px or velocity > 0.5 px/ms)

## 📋 5. Sheet & Drawer Math

### 5.1 Bottom sheet (mobile)
- Attaches flush to the bottom edge (`--gap-sheet: 0`)
- Default height: `auto` up to `max-height: 90vh`
- **Snap points:** 30%, 60%, 90% — the sheet snaps to the nearest on release if `|velocity| < 0.3 px/ms`, otherwise follows velocity
- Drag handle hit zone: 44px tall minimum, even though the visible handle is only 4px

### 5.2 Side drawer (desktop)
- Attaches flush to the end edge (RTL: left; LTR: right)
- Width: `min(480px, 40vw)`
- **Enter:** slide-in 320ms with easing `cubic-bezier(0.22, 1, 0.36, 1)`
- **Exit:** slide-out 220ms with easing `cubic-bezier(0.4, 0, 1, 1)`
- Scrim covers everything to the other side

## 🔴 6. Badge & Indicator Math

### 6.1 Count badge on an icon
Badge center is offset from the icon's top-end corner by `(--badge-offset, --badge-offset)` — i.e., it overlaps the icon slightly so it reads as attached.

Badge minimum size: `--badge-min-size` (18px). Width grows for 2+ digits; height stays constant.

- **1 digit:** square 18×18
- **2 digits:** ~24×18
- **3+ digits:** shows 99+ and caps at ~32×18

Border: 2px solid `--bg-surface` (the badge is the punch-out shape on the icon).

```javascript
badgeTop  = -BADGE_OFFSET;  // 2px above icon top
badgeEnd  = -BADGE_OFFSET;  // 2px past icon end (inline-end)
```

### 6.2 Live dot (no count)
8×8 circle. Same offset rules as count badge but with no border.

If the host element is interactive, the dot sits inside the host's padding so it doesn't enlarge the hit target.

### 6.3 Pulse animation
Live dots pulse with a `scale(1 → 1.6) + opacity(1 → 0)` halo. Duration 2000ms, loop, ease-out. The solid dot underneath doesn't animate.

## 🎯 7. Touch Target Math

### 7.1 Minimum size
- **Touch input:** `--target-min` (44px)
- **Mouse input** (desktop, `pointer: fine`): `--target-dense` (36px) permitted but encouraged only for dense toolbars

### 7.2 Invisible hit expansion
If the visible element is smaller than the minimum, extend the hit area with padding on the interactive element — not by enlarging the visual.

A 16×16 checkbox inside a 44×44 label is correct.

```css
/* checkbox that looks 18px but targets 44px */
.checkbox {
  width: 44px; height: 44px;
  display: grid; place-items: center;
}
.checkbox::before {
  content: ""; width: 18px; height: 18px; /* visual */
}
```

### 7.3 Adjacent target gap
Adjacent interactive targets must have at least `--target-gap` (8px) of non-interactive space between their hit areas.

Mis-tap rate correlates directly with this gap — do not skimp.

### 7.4 Off-by-a-few-pixels forgiveness
For checkboxes, radios, and small toggles in a row/cell context, extend the hit area to cover the full cell or row if clicking anywhere on the row should select.

The visual target stays small; the interactive area is cell-wide.

## 🌀 8. Transform Origin & Scale-In Math

Panels, dropdowns, and tooltips scale in from their anchor, not from their own center.

### 8.1 Origin formula
```javascript
transformOrigin =
  placement === "bottom-start" ? "top inline-start" :
  placement === "bottom-end"   ? "top inline-end" :
  placement === "top-start"    ? "bottom inline-start" :
  placement === "top-end"      ? "bottom inline-end" :
  placement === "right-start"  ? "inline-start top" :
  placement === "left-start"   ? "inline-end top" :
  "center";
```

### 8.2 Enter animation
- **Initial:** `opacity: 0; scale: 0.96; translate: 0 -4px` (for bottom placements)
- **Final:** `opacity: 1; scale: 1; translate: 0 0`
- **Duration:** 180ms
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)`

### 8.3 Exit animation
Mirror of enter, but 140ms and easing `cubic-bezier(0.4, 0, 1, 1)`.

If the user opens the panel again within 80ms of close, cancel the exit and reuse the same node. No remount flicker.

## 🧱 9. Z-Index Contract (formalized)

```css
--z-base:          0       /* page content */
--z-sticky:        50      /* topbar, bottom nav */
--z-sidebar:       60      /* desktop sidebar */
--z-dropdown:      400     /* menus, popovers */
--z-overlay:       900     /* modal/sheet scrims */
--z-modal:         1000    /* modal surface, sheets */
--z-toast:         1100    /* toasts */
--z-tooltip:       1200    /* tooltips — highest */
```

### Rules
- Never use a z-index not in this list
- Nothing from the shell (topbar, sidebar, bottom nav) may be interactive while any surface at `--z-overlay` or above is open. Set `inert` on the shell
- Stacking contexts are created intentionally, not accidentally by transform or opacity. Audit for surprise contexts

## 🧭 10. Focus Ring Geometry

### 10.1 Shape
Focus rings are **outside** the element, not inside.

```css
outline: 2px solid var(--brand-500);
outline-offset: 2px;
border-radius: inherit;  /* match the element's own radius */
```

### 10.2 Never shift layout
The ring is painted via `outline` (which doesn't affect layout) or `box-shadow` (also outside the box model) — never a border, which would shift neighbors.

### 10.3 Rounded focus on rounded elements
If the focusable element has `border-radius: X`, the ring has `border-radius: X + 2px` (the offset), so the ring is concentric, not parallel.

## 📏 11. Spacing Rhythm (vertical flow)

### 11.1 4-point grid
All spacing values are multiples of 4: **4, 8, 12, 16, 20, 24, 32, 40, 48, 64**.

No 10, 14, 18, 30.

### 11.2 Section spacing
- **Between related items** (row to row): 8px
- **Between grouped items** of the same kind (nav items within a section): 2px
- **Between sections** (separate groups): 24px
- **Between a section title and its content:** 8px
- **Between a page title and the first content:** 16px on mobile, 24px on desktop

### 11.3 Padding inheritance
A container's inside padding is always ≥ the spacing of items inside it.

A card with `gap: 16px` between children has `padding: 16px` or greater. Never the other way around.

## 🔄 12. Loading & Skeleton Geometry

### 12.1 Skeletons match destination shape
Every skeleton block's dimensions match the eventual content's dimensions within ±2px.

A skeleton that's shorter or narrower than the real row causes reflow on load.

### 12.2 Skeleton shimmer
- **Background:** `--bg-muted`
- **Shimmer:** linear gradient from-transparent via-rgba(255,255,255,0.5) to-transparent, width 40%, translates across the skeleton over 1400ms, repeats infinite
- **Disable shimmer** on `prefers-reduced-motion` — show a static `--bg-muted` block

### 12.3 Skeleton count matches data
If the API returns paginated data of typical size N, render N skeleton rows — not 3, not 50.

## 📍 13. Scroll & Sticky Math

### 13.1 Sticky topbar z-index
`--z-sticky` (50). The topbar stays interactive on scroll. Its background transitions from transparent to `--bg-surface` with `backdrop-filter: blur(12px)` once `scrollY > 8px`.

### 13.2 Scroll-into-view padding
When programmatically scrolling a focused element into view (e.g., arrow-key navigation in a list), leave 16px of padding from the viewport edge:

```javascript
element.scrollIntoView({ block: "nearest", inline: "nearest" });
// Then verify: if the element is within 16px of an edge, scroll by the delta.
```

### 13.3 Momentum preservation
Nested scrollable containers: the inner container should not trap scroll momentum.

If the inner is at its scroll boundary, pass momentum to the outer container (`overscroll-behavior: contain` on the inner only if it genuinely captures; default is `auto`).

### 13.4 Anchor-based scroll
A sticky element's resting position is `top: var(--topbar-height)` (or `bottom: var(--bottomnav-height)` on mobile).

Compute these as CSS variables set at the root so every sticky child shares them.

## 🧮 14. RTL Mirroring Math

All positioning math uses **logical axes**, not physical:
- `inline-start` / `inline-end` (instead of left/right)
- `block-start` / `block-end` (instead of top/bottom)

Transforms on the inline axis flip sign in RTL automatically when using `translate: inline-start` patterns; for raw `translateX`, multiply by -1 in RTL.

```javascript
const dir = document.documentElement.dir;  // "rtl" | "ltr"
const sign = dir === "rtl" ? -1 : 1;
element.style.transform = `translateX(${sign * offset}px)`;
```

**Mirror directional icons** (chevrons, arrows, back). **Do NOT mirror:** logos, media controls (play/pause), numbers, clocks.

## ⚠️ 15. Common Violations — Reject List

- ❌ A panel rendered within 16px of a viewport edge
- ❌ A submenu that closes when cursor moves diagonally toward it
- ❌ A toast stack with more than 3 visible at once
- ❌ A modal glued to the top of the viewport with no vertical offset
- ❌ A focus ring inside the element (inset) instead of outside
- ❌ A badge that sits in the geometric center of an icon instead of offset to the corner
- ❌ An arrow on a popover that is NOT pointing at the trigger's center (or clamped limit)
- ❌ A scale-in animation with `transform-origin: center` on a panel anchored to a trigger
- ❌ A sticky element with z-index that doesn't match a token
- ❌ A skeleton that's a generic spinner wheel instead of a shaped layout
- ❌ A hover state that shifts a neighbor's position by even 1px
- ❌ A touch target smaller than 44px with no expanded hit area
- ❌ Two adjacent interactive targets with less than 8px between their hit boundaries
- ❌ A z-index value that's not one of the seven tokens
- ❌ A modal that doesn't set `inert` on the shell while open

## 🧷 Enforcement

Wire this into code review. Every PR that introduces a new floating/stacking/anchored surface must reference the relevant section of this document in the description. If it doesn't, it doesn't merge.

These numbers aren't opinions. They're the substrate on which the craft-feel of the whole app rests. Change them globally when you have a reason; don't override them locally.

## 🎯 Dabt-Specific Enhancements

### For Arabic/RTL Support
- All positioning uses logical properties (`inset-inline-start`, `inset-inline-end`)
- Badge offsets respect RTL: `top: -2px; inset-inline-end: -2px`
- Notification panels spawn from `inset-inline-end` in LTR, `inset-inline-start` in RTL

### For Educational Context
- Toast durations extended by 1s for Arabic text (reading speed consideration)
- Modal `--modal-top-offset` increased to 12vh on mobile (more thumb-friendly)
- Touch targets always 44px minimum (no dense mode on tablets used by students)

### For Scanner/QR Features
- Camera overlays at `--z-camera: 1050` (between modal and toast)
- QR detection feedback uses haptic + visual (not just visual)
- Scanner UI elements have 56px minimum touch targets (larger for quick scanning)
