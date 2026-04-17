---
inclusion: auto
---

# 📏 UI Craft Rules — Apply to Every Screen of Dabt

These rules are non-negotiable. Apply them to every UI you build or refactor for the Dabt app (dashboard shell, scanner, schedule, behavior, exits, history — all of it). If a rule conflicts with a quick solution, the rule wins.

They are distilled from how teams like Notion actually ship craft. They are ordered by how often they get violated, not by importance — every rule here is mandatory.

## 🧱 A. Architecture & Building Blocks

### A1. Build primitives, not one-off features
Before you add a specialized component, ask: is this a new kind of thing, or is it a variation of something we already have? If it's a variation, extend the existing primitive. Don't ship a new component that overlaps 80% with an existing one.

**Applied to Dabt:** a "behavior card," an "exit card," and a "student card" should share one Card + one StudentChip primitive with props — not three hand-rolled components.

**Reject if:** you see two components with 70%+ overlapping markup.

### A2. Every new building block must interoperate with every other
If your new Chip doesn't work inside a TableCell, a Sheet, and the Sidebar, it's not done. Test placement in at least 3 real contexts before shipping.

**Reject if:** a component breaks when dropped into a different parent.

### A3. Unify concepts that are secretly the same
If the product has a "flag," a "pin," a "star," and a "label" that all do the same thing, they're one concept with different names. Pick one name and kill the rest.

**Applied to Dabt:** behavior severity, priority, tag, and category should not all coexist. Audit and collapse.

### A4. Naming is a product decision
Don't call a database a "table" just because "table" is friendlier — if it's genuinely a different concept, give it its own name and teach it. Pick the word that best represents what the thing actually is, not the word that's shortest.

## 👤 B. Designing for the User Spectrum

### B1. Every screen must work for the Resident
~65% of users are Residents — they want the tool to just work without fiddling. The default state of every screen must be useful without any configuration. No screen may require setup before it does its primary job.

**Reject if:** a teacher opens a new class view and sees an empty page with "configure columns to get started."

### B2. Every screen must also reward the Architect
The remaining ~5% will push the tool to its limit. They must have a path (usually hidden) to power features.

**Pattern:** progressive disclosure. Power settings live behind an explicit action ("Customize layout," "Advanced filters"), never in the default surface.

### B3. Never design for the average user
Averaging every user's needs produces a product nobody likes. For each screen, name the specific user type it's optimized for (Resident teacher taking attendance, Architect admin building a report). Design for that person, then make sure the others aren't blocked.

### B4. Progressive disclosure is the default
New concepts appear only after the user has interacted with their prerequisites. A teacher shouldn't see "bulk override" before they've ever taken attendance once.

## 🎯 C. Micro-Detail Rules (the ones nobody notices if done right)

### C1. Forgiving hit targets
Every checkbox, radio, toggle, and small icon button must have a click zone at least 44×44 px, even if the visible element is smaller. Extend the hit area with padding on the interactive element, not by making the visual bigger.

**Reject if:** a 16px checkbox has a 16px click target.

### C2. Tabular numerals on every number that updates
Any number that can change (scan count 15/30, FPS, percentages, timers, durations, grades, totals) must use `font-variant-numeric: tabular-nums`. Numbers must never jitter the layout width.

**Reject if:** the digit 1 is narrower than 8 in a count that updates.

### C3. Submenu / popover diagonal geometry
When a submenu opens to the side, moving the cursor diagonally toward it must not close it. Use pointer-path geometry (cursor angle toward the submenu's bounds) — not a raw onMouseLeave.

**Reject if:** users lose the submenu when sliding their cursor at an angle.

### C4. Border-radius adapts to grouping
When items are selected or grouped as a contiguous block, their corners must round only on the outside of the group. A middle item has square corners; the top rounds its top corners; the bottom rounds its bottom.

Same rule for hover and focus within list groups.

### C5. Hover states must not shift layout
A 1px border that appears on hover must be compensated for in the default state (use an inset ring or a transparent border of the same width). Nothing visible should move when you hover.

**Reject if:** any element shifts position on hover.

### C6. Arrow-key navigation must auto-scroll with padding
When arrowing through a list, the focused item must stay at least 16px from the visible edge of its container. No focused items half-clipped by the scroll edge. No wrap-around at the ends (press-and-hold stops at the bottom, it doesn't loop).

### C7. Hovering resets arrow-key focus
If a user is arrowing and then hovers over a different item, the next arrow press should continue from the hovered item, not from the previous arrow position.

### C8. Keyboard cursor inside autocomplete menus
In mention menus and autocomplete (e.g., typing @student), the left/right arrow keys must move the text cursor within the trigger text without closing the menu. The menu only closes when the cursor exits the trigger range.

### C9. Input placeholder text updates with context
When an autocomplete has a selection highlighted, start typing must reveal the rest as inline ghost text, not replace what's shown.

**Example:** typing `am` with `ahmed` highlighted should show `am|hed` as typable vs. placeholder.

### C10. Icon alignment is pixel-exact
Every icon in the same column must share a bounding box. If a page icon is 16×16 and a view icon is 14×14, wrap both in a 20×20 container so their centers align. No icons visually drifting left/right across rows.

### C11. Empty states teach, not apologize
Never show "No items yet" with a sad face. Show a realistic preview (3–5 ghosted placeholder rows, grayed-out sample data, a dotted outline of what the populated state looks like) so the user immediately understands what this screen becomes.

**Example:** the empty attendance list should render 5 ghosted student rows, not "No students scanned."

### C12. Duplicates never scold
If a user does something redundant (scans the same QR twice, clicks a disabled button, presses Enter on an empty field), respond silently or with the subtlest possible feedback. Never vibrate, toast, or modal them for a harmless action.

### C13. Disabled states are explicit
A disabled button is never just "grayed out." It must have:
- `aria-disabled="true"`
- `cursor: not-allowed`
- no hover/focus response
- if the reason for disablement isn't obvious — a tooltip explaining why on hover/focus

### C14. Loading states are shaped like their destination
Skeletons must match the exact layout of the content they replace. Not a generic spinner. Not a centered wheel. The skeleton is the final layout with `--bg-muted` blocks.

### C15. Animation duration scales with distance and frequency
- **Micro interactions** (hover, tap, toggle): 120–150ms
- **Panel reveals** (dropdown, sheet): 220ms
- **Full-screen transitions** (route change, modal): 320ms
- **Celebrations** (one-time rewards): up to 480ms

Frequent interactions get shorter durations. The more often a user sees it, the faster it must be.

## ✍️ D. Typography & Numbers

### D1. Never mix two font families in the same sentence
Arabic (IBM Plex Sans Arabic) and Latin (Inter) each render the content in their own locale. Don't let a single string have mixed fonts because the fallback chain kicked in — use unicode-range correctly.

### D2. Six sizes max across the app
12 / 13 / 15 / 17 / 22 / 32. If you need a 7th, delete one first.

### D3. Three weights max
400 / 500 / 600. Bold (700) only for the single most important number on a screen (the primary count). Never for body text.

### D4. Line-height is a function of role
- **UI controls:** 1.3
- **Labels:** 1.4
- **Body:** 1.55
- **Long Arabic text:** 1.7

## 🎨 E. Color & Surface

### E1. Color is never the only signal
A red dot must also have an icon or a label. A green checkmark must also have the word "Present." Colorblind users, grayscale screenshots, and low-contrast environments must all still communicate the state.

### E2. Accent colors re-tint accents only
Mode colors (attendance green, behavior blue, exit orange, brand purple) re-tint accents: buttons, focus rings, badge tints, corner markers. They never re-tint backgrounds, body text, dividers, or surfaces.

If every page in a different mode looks radically different, you've gone too far.

### E3. Shadows are earned
A shadow means "this element floats above the plane." Nav items, list rows, inputs, and dividers are on the plane, not above it — they get no shadow.

Only cards, dropdowns, sheets, modals, toasts, and tooltips get shadows.

### E4. Grayscale-icon users exist
Allow every default-colored icon to be switched to a neutral tone via user preference. Someone wants a monochrome sidebar — they're allowed.

## 🧭 F. Information Architecture

### F1. If a menu has more than 7 items, it needs sections
Group related items with a small uppercase label (12px, letter-spacing 0.08em). Never show a flat list of 10+ menu items.

### F2. Search before settings
If a screen exposes more than 5 configurable options, a search/filter input is mandatory at the top.

### F3. Keyboard shortcut on every primary action
Every screen's primary action has a keyboard shortcut. The shortcut is displayed in the button's tooltip and in the menu (⌘K pattern).

If a power user can't keyboard-drive your screen, it isn't done.

### F4. Never push when a sheet suffices
If an action is a detour (review, edit, confirm) and the user wants to return to where they were, use a sheet or drawer — not a route push that loses their context.

Pushes are for destinations; sheets are for detours.

## 🏗️ G. Code & File Rules

### G1. No adjective prefixes on file names
No `advanced-`, `enhanced-`, `smart-`, `super-`, `new-`, `v2-`, `pro-`, `modern-`.

If you need to disambiguate by platform or role (`CardMobile`, `CardCompact`), that's fine. Adjectives are not.

### G2. Split aggressively
No file over ~200 lines. A component with distinct sub-parts splits into a folder. Prefer 20 small files over 3 big ones — it makes editing and reviewing painless.

### G3. No marketing words in code comments
Never write `// enterprise-grade`, `// production-grade`, `// inspired by Apple`, `// world-class`, `// blazing-fast`.

Comments describe what and why, not how impressive.

### G4. No any, no !important, no magic numbers
Types are props-first. Tokens are variables. If a number appears twice, it's a constant.

### G5. Logical properties only
`margin-inline-start`, `padding-inline-end`, `inset-inline-*`. Never `left`, `right`, `ml-*`, `mr-*`.

RTL must work without re-authoring.

### G6. One icon set
Lucide. Don't mix with Heroicons, Material, or FontAwesome. Ever.

### G7. Platform logic in hooks, not components
Anything touching `navigator`, `window`, `localStorage`, cameras, notifications, haptics — lives in a hook. UI components stay dumb and testable.

### G8. State: the smallest possible scope
- Local state first (`useState`)
- Shared-but-bounded → context or Zustand slice
- Server state → React Query
- Global broadcast state is rare — justify it

## 🧪 H. Building in Code, Not Figma

### H1. Living prototypes beat static mocks
For any screen with hover, keyboard, animation, or real-time state (scanner, list editing, menus, drag-drop), build it in code before declaring the design "done."

Figma can't show you that the submenu closes when the cursor moves diagonally.

### H2. Use the product you built, every day, for a week
Before shipping a new screen, the team using it themselves for a week is non-negotiable. Defaults that feel fine in a 10-minute review break down after 40 uses.

### H3. Tune defaults to the real user's session length
A teacher uses the app for 8 hours. Font sizes, contrast, motion, and density must be tuned for 8-hour comfort — not the 30-second first impression of a demo.

## 🚫 I. Feature Discipline

### I1. Every new feature must answer: would removing it make the product worse for the Resident?
If the answer is "only for the Architect," it goes behind progressive disclosure. If the answer is "no one," it doesn't ship.

### I2. The "more views" trap
When users ask for more view types (map view, Gantt view, org chart), ask: can an existing view be configured to do this?

If yes, configure. If no, and it's strictly necessary, add. Never add a view because a single user asked.

### I3. Simplify before shipping — three rounds
Every feature goes through at least three simplification passes. Auto-label at Notion went from prompt field → structured input → no input, just buttons.

Your first version is almost certainly too open-ended.

### I4. Favor fewer, stronger defaults over many options
Each option you expose is a decision you've pushed onto the user. Most users don't want the decision — they want a good default.

## 🎁 J. The Care Test

Before marking any screen "done," answer these out loud:

1. If a user clicks 2px outside a target, does it still work?
2. Do the numbers on this screen stay aligned when they change?
3. Does every primary action have a keyboard shortcut, shown in UI?
4. If I cover the colors, can I still tell the states apart?
5. Do hover states shift any pixel of layout?
6. Can a Resident use this without reading instructions?
7. Is there a progressive path for an Architect to go deeper?
8. Does the empty state teach what the populated state is?
9. When I do something wrong (duplicate, invalid), does the UI scold me?
10. Would a designer from Notion, Linear, or Apple flag anything if they opened this right now?

If any answer is "no" or "I don't know," the screen isn't done.

## 🔒 K. Enforcement

When building or editing any screen in Dabt, start by reading this file. At the end of each component, do a quick self-audit against the rules in sections C and J.

If a reviewer catches a violation of any rule in A, C, G, or J, the PR goes back — no exceptions, no "we'll fix it later."

The point of these rules is not to constrain you. It's to free you from re-deciding the same small things on every screen so you can spend the saved energy on the parts that actually need judgment.
