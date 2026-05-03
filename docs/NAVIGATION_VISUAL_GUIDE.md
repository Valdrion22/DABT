# Navigation Visual Guide

Quick visual reference for collapsible navigation sections.

---

## Desktop Sidebar - Expanded State

```
┌─────────────────────────────────────┐
│  🟣 Dabt                      ◀     │  ← Logo + Collapse button
├─────────────────────────────────────┤
│  🔍 Search...                   /   │  ← Search bar
├─────────────────────────────────────┤
│                                     │
│  MAIN                           ▼   │  ← Clickable section header
│  ├─ 📊 Dashboard                    │
│  ├─ 📷 Scanner                      │
│  └─ 👥 Students                     │
│                                     │
│  DAILY TASKS                    ▼   │  ← Clickable section header
│  ├─ 📅 Attendance                   │
│  ├─ 🚪 Exit Management              │
│  └─ 🚩 Behavior                     │
│                                     │
│  HISTORY & REPORTS              ▶   │  ← Collapsed section
│                                     │
│  SYSTEM                         ▼   │  ← Clickable section header
│  ├─ ⚙️  Settings                    │
│  └─ ❓ Help & Support               │
│                                     │
├─────────────────────────────────────┤
│  📚 Current Lesson Card             │  ← Quick action widget
├─────────────────────────────────────┤
│  👤 User Profile Menu               │  ← Profile + logout
└─────────────────────────────────────┘
```

---

## Desktop Sidebar - Collapsed State

```
┌────────┐
│   🟣   │  ← Logo icon
│   ▶    │  ← Expand button
├────────┤
│        │
│  ───   │  ← Section divider
│  📊    │  ← Dashboard icon
│  📷    │  ← Scanner icon
│  👥    │  ← Students icon
│        │
│  ───   │  ← Section divider
│  📅    │  ← Attendance icon
│  🚪    │  ← Exits icon
│  🚩    │  ← Behavior icon
│        │
│  ───   │  ← Section divider (collapsed)
│        │
│  ───   │  ← Section divider
│  ⚙️     │  ← Settings icon
│  ❓    │  ← Help icon
│        │
├────────┤
│   👤   │  ← User avatar
└────────┘
```

---

## Mobile Navigation Drawer

```
┌──────────────────────────────────────┐
│  🟣 Dabt                          ✕  │  ← Header + close
│  School Safety Intelligence          │
├──────────────────────────────────────┤
│                                      │
│  MAIN                            ▼   │  ← Tap to collapse
│  ├─ 📊 Dashboard                     │
│  ├─ 📷 Scanner                       │
│  └─ 👥 Students                      │
│                                      │
│  DAILY TASKS                     ▼   │  ← Tap to collapse
│  ├─ 📅 Attendance                    │
│  ├─ 🚪 Exit Management               │
│  └─ 🚩 Behavior                      │
│                                      │
│  HISTORY & REPORTS               ▶   │  ← Collapsed (tap to expand)
│                                      │
│  SYSTEM                          ▼   │  ← Tap to collapse
│  ├─ ⚙️  Settings                     │
│  └─ ❓ Help & Support                │
│                                      │
├──────────────────────────────────────┤
│  ⚙️  Settings  │  ❓ Help  │  🚪 Logout │  ← Quick actions
├──────────────────────────────────────┤
│  👤 Ahmed Mohammed                   │  ← User profile
│     Teacher • Online                 │
└──────────────────────────────────────┘
```

---

## Student Affairs - Printing Section

```
┌─────────────────────────────────────┐
│  PRINTING & CARDS               ▼   │  ← Parent section (collapsible)
│  ├─ 🎫 Print Student Card           │
│  ├─ 📋 Print All Cards              │
│  ├─ 👨‍🏫 Print Teachers               │  ← NEW
│  └─ 🗂️  Manage Cards                 │
└─────────────────────────────────────┘
```

**Collapsed:**
```
┌─────────────────────────────────────┐
│  PRINTING & CARDS               ▶   │  ← Click to expand
└─────────────────────────────────────┘
```

---

## Attendance Officer - Organized Sections

**Before (1 long section):**
```
┌─────────────────────────────────────┐
│  ABSENCE MANAGEMENT             ▼   │
│  ├─ 📊 Overview                     │
│  ├─ 📅 Daily Absences               │
│  ├─ ⏰ First Period & Late          │
│  ├─ 🔍 Student Search               │
│  ├─ 📚 Classes                      │
│  ├─ 🔀 Exit Reconciliation          │
│  └─ 📝 Audit Log                    │  ← 7 items in one section
└─────────────────────────────────────┘
```

**After (3 organized sections):**
```
┌─────────────────────────────────────┐
│  OVERVIEW                       ▼   │
│  ├─ 📊 Dashboard                    │
│  └─ 🔍 Student Search               │
│                                     │
│  DAILY MANAGEMENT               ▼   │
│  ├─ 📅 Daily Absences               │
│  ├─ ⏰ First Period & Late          │
│  └─ 📚 Classes                      │
│                                     │
│  RECONCILIATION & AUDIT         ▼   │
│  ├─ 🔀 Exit Reconciliation          │
│  └─ 📝 Audit Log                    │
└─────────────────────────────────────┘
```

---

## Animation States

### Expanding Section
```
Frame 1 (0ms):     SECTION ▶  (collapsed, max-height: 0)
Frame 2 (50ms):    SECTION ▷  (expanding, max-height: 500px)
Frame 3 (100ms):   SECTION ▽  (expanding, max-height: 1000px)
Frame 4 (200ms):   SECTION ▼  (expanded, max-height: 2000px)
```

### Collapsing Section
```
Frame 1 (0ms):     SECTION ▼  (expanded, max-height: 2000px)
Frame 2 (50ms):    SECTION ▽  (collapsing, max-height: 1000px)
Frame 3 (100ms):   SECTION ▷  (collapsing, max-height: 500px)
Frame 4 (200ms):   SECTION ▶  (collapsed, max-height: 0)
```

**Transition:** `200ms ease-out` with opacity fade

---

## Interaction Patterns

### Click Section Header
```
User clicks:  "DAILY TASKS ▼"
              ↓
State change: expandedSections.delete('daily-tasks')
              ↓
Animation:    Items fade out + slide up (200ms)
              ↓
Result:       "DAILY TASKS ▶" (collapsed)
```

### Persist to Storage
```
User collapses section
              ↓
useEffect triggers
              ↓
localStorage.setItem('sidebar-expanded-sections', '["main","system"]')
              ↓
Page reload
              ↓
State restored from localStorage
              ↓
Only "main" and "system" sections expanded
```

---

## Accessibility

### Screen Reader Announcement
```
User focuses section header:
  "Daily Tasks section, expanded, button"

User clicks to collapse:
  "Daily Tasks section, collapsed"

User presses Enter/Space:
  Same as click (toggles section)
```

### Keyboard Navigation
```
Tab       → Focus next section header
Shift+Tab → Focus previous section header
Enter     → Toggle section expand/collapse
Space     → Toggle section expand/collapse
Escape    → Close mobile drawer (mobile only)
```

---

## Color Coding (Optional Future Enhancement)

```
┌─────────────────────────────────────┐
│  🟣 MAIN                        ▼   │  ← Purple accent
│  🟢 DAILY TASKS                 ▼   │  ← Green accent
│  🔵 HISTORY & REPORTS           ▼   │  ← Blue accent
│  ⚫ SYSTEM                      ▼   │  ← Gray accent
└─────────────────────────────────────┘
```

---

## Responsive Breakpoints

| Screen Size | Sidebar Behavior | Sections |
|-------------|------------------|----------|
| < 768px     | Hidden (mobile drawer) | Collapsible |
| 768px - 1024px | Floating with backdrop | Collapsible |
| > 1024px    | Fixed sidebar | Collapsible |

---

## State Persistence Keys

```javascript
// Desktop sidebar
localStorage.getItem('sidebar-collapsed')           // true/false
localStorage.getItem('sidebar-expanded-sections')   // ["main","daily-tasks"]

// Mobile nav
localStorage.getItem('mobile-nav-expanded-sections') // ["main","system"]

// Shell sidebar
localStorage.getItem('shell-sidebar-expanded-sections') // ["overview","monitoring"]
```

---

**Last Updated:** 2026-05-03
