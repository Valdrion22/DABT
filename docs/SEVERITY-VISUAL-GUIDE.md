# Behavior Severity Visual Guide

## Visual Representation

### Card Layout (Desktop)

```
┌─────────────────────────────────────────────────────────────┐
│  ┌──────────┐                                                │
│  │  🔔      │  Alarm — Keep Private                    1ت   │
│  │ Emerald  │                                                │
│  │ Gradient │  Private record. Suitable for first-time      │
│  └──────────┘  or minor incidents.                          │
│                                                              │
│  [Hover to see tooltip with detailed explanation]           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  ┌──────────┐                                                │
│  │  💬      │  Notification — Share with Admin         2إ   │
│  │ Orange   │                                                │
│  │ Gradient │  Admin sees it in their summary. No           │
│  └──────────┘  immediate action required.                   │
│                                                              │
│  [Hover to see tooltip with detailed explanation]           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  ┌──────────┐                                                │
│  │  ⚠️      │  Decision — Request Action               3ق   │
│  │   Red    │                                                │
│  │ Gradient │  Triggers full escalation. Timer starts       │
│  └──────────┘  immediately.                                 │
│                                                              │
│  [Hover to see tooltip with detailed explanation]           │
└─────────────────────────────────────────────────────────────┘
```

### Card Layout (Mobile with Info Button)

```
┌─────────────────────────────────────────────────────┐
│  ┌────────┐                                          │
│  │  🔔    │  Alarm — Keep Private  ⓘ          1ت   │
│  │Emerald │                                          │
│  │Gradient│  Private record. Suitable for           │
│  └────────┘  first-time or minor incidents.         │
│                                                      │
│  [Tap ⓘ to expand guide]                            │
└─────────────────────────────────────────────────────┘

[When info button tapped:]

┌─────────────────────────────────────────────────────┐
│  ┌────────┐                                          │
│  │  🔔    │  Alarm — Keep Private  ⓘ          1ت   │
│  │Emerald │                                          │
│  │Gradient│  Private record. Suitable for           │
│  └────────┘  first-time or minor incidents.         │
│                                                      │
│  ┌───────────────────────────────────────────────┐  │
│  │ ⓘ What does this mean?                        │  │
│  │                                               │  │
│  │ This creates a private record only you can   │  │
│  │ see. Good for documenting minor issues or    │  │
│  │ first-time incidents. No notifications are   │  │
│  │ sent.                                         │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## Icon Design Specifications

### Alarm (Level 1)
```
┌──────────────┐
│              │
│   ┌──────┐   │
│   │  🔔  │   │  Icon: Bell
│   │      │   │  Size: 24x24px
│   └──────┘   │  Color: White
│              │  Background: Linear gradient
│              │    from-emerald-400 (#34D399)
│              │    to-teal-500 (#14B8A6)
└──────────────┘
Container: 48x48px, rounded-[14px], shadow-sm
```

### Notification (Level 2)
```
┌──────────────┐
│              │
│   ┌──────┐   │
│   │  💬  │   │  Icon: MessageSquare
│   │      │   │  Size: 24x24px
│   └──────┘   │  Color: White
│              │  Background: Linear gradient
│              │    from-orange-400 (#FB923C)
│              │    to-amber-500 (#F59E0B)
└──────────────┘
Container: 48x48px, rounded-[14px], shadow-sm
```

### Decision (Level 3)
```
┌──────────────┐
│              │
│   ┌──────┐   │
│   │  ⚠️  │   │  Icon: AlertTriangle
│   │      │   │  Size: 24x24px
│   └──────┘   │  Color: White
│              │  Background: Linear gradient
│              │    from-red-400 (#F87171)
│              │    to-rose-500 (#F43F5E)
└──────────────┘
Container: 48x48px, rounded-[14px], shadow-sm
```

## Color Palette

### Alarm (Green)
- **Primary**: `#00B894` (Emerald)
- **Background**: `#E0FAF4` (Light mint)
- **Icon Gradient**: `emerald-400` → `teal-500`
- **Badge**: `1ت` on mint background

### Notification (Orange)
- **Primary**: `#FFA726` (Orange)
- **Background**: `#FFF3E0` (Light peach)
- **Icon Gradient**: `orange-400` → `amber-500`
- **Badge**: `2إ` on peach background

### Decision (Red)
- **Primary**: `#EF4444` (Red)
- **Background**: `#FEF2F2` (Light pink)
- **Icon Gradient**: `red-400` → `rose-500`
- **Badge**: `3ق` on pink background

## Interaction States

### Default State
```
┌─────────────────────────────────────────┐
│  [Icon]  Label                    Badge │
│          Description                    │
└─────────────────────────────────────────┘
Border: 2px solid #E4E4E7 (zinc-200)
Background: white
Shadow: none
```

### Hover State (Desktop)
```
┌─────────────────────────────────────────┐
│  [Icon]  Label                    Badge │
│          Description                    │
└─────────────────────────────────────────┘
       ↓
┌───────────────────────────────────────┐
│ Detailed explanation appears here     │
│ in a dark tooltip below the card      │
└───────────────────────────────────────┘

Transform: scale(1.02), translateY(-2px)
Shadow: md (medium)
```

### Selected State
```
┌─────────────────────────────────────────┐
│  [Icon]  Label                    Badge │
│          Description                    │
└─────────────────────────────────────────┘
Border: 2px solid [severity color]
Background: [severity bgColor]
Shadow: lg (large)
```

### Pressed State
```
Transform: scale(0.98)
Duration: 100ms
```

## Tooltip Design (Desktop)

```
┌─────────────────────────────────────────────────────┐
│  [Card content]                                     │
└─────────────────────────────────────────────────────┘
       ▲
       │ (arrow pointer)
       │
┌─────────────────────────────────────────────────────┐
│  This creates a private record only you can see.    │
│  Good for documenting minor issues or first-time    │
│  incidents. No notifications are sent.              │
└─────────────────────────────────────────────────────┘

Background: #18181B (zinc-900)
Text: white
Padding: 16px
Border radius: 16px
Shadow: xl
Arrow: 16x16px, rotated 45deg
Animation: fade-in, slide-up (200ms)
```

## Guide Panel Design (Mobile)

```
┌─────────────────────────────────────────────────────┐
│  [Card content with info button]                    │
└─────────────────────────────────────────────────────┘
       │
       ▼ (expands below)
       │
┌─────────────────────────────────────────────────────┐
│  ⓘ What does this mean?                             │
│                                                      │
│  This creates a private record only you can see.    │
│  Good for documenting minor issues or first-time    │
│  incidents. No notifications are sent.              │
└─────────────────────────────────────────────────────┘

Background: [severity bgColor]
Text: [severity color]
Padding: 16px
Border radius: 16px
Margin top: 8px
Animation: expand-down (300ms)
```

## Badge Design

### Alarm Badge
```
┌──────┐
│  1ت  │  Font: Bold, 12px
└──────┘  Background: #E0FAF4 (mint)
          Color: #00B894 (emerald)
          Padding: 6px 12px
          Border radius: 9999px (full)
```

### Notification Badge
```
┌──────┐
│  2إ  │  Font: Bold, 12px
└──────┘  Background: #FFF3E0 (peach)
          Color: #FFA726 (orange)
          Padding: 6px 12px
          Border radius: 9999px (full)
```

### Decision Badge
```
┌──────┐
│  3ق  │  Font: Bold, 12px
└──────┘  Background: #FEF2F2 (pink)
          Color: #EF4444 (red)
          Padding: 6px 12px
          Border radius: 9999px (full)
```

## Animation Specifications

### Card Entrance
```
Initial: opacity: 0, x: -20
Animate: opacity: 1, x: 0
Delay: index * 0.1s (staggered)
Duration: 400ms
Easing: ease-out
```

### Hover Animation
```
Scale: 1.02
TranslateY: -2px
Duration: 200ms
Easing: ease-out
```

### Tap Animation
```
Scale: 0.98
Duration: 100ms
Easing: ease-in-out
```

### Tooltip Fade-in
```
Initial: opacity: 0, y: 10
Animate: opacity: 1, y: 0
Duration: 200ms
Easing: ease-out
```

### Guide Panel Expand
```
Initial: opacity: 0, height: 0
Animate: opacity: 1, height: auto
Duration: 300ms
Easing: ease-in-out
```

## Spacing & Layout

### Card Spacing
- Gap between cards: 12px
- Card padding: 20px
- Icon-to-text gap: 16px
- Text-to-badge gap: 16px

### Icon Container
- Size: 48x48px
- Border radius: 14px
- Icon size: 24x24px
- Stroke width: 2.5px

### Typography
- Label: font-bold, text-zinc-900
- Description: text-sm, text-zinc-600, leading-relaxed
- Badge: text-xs, font-bold
- Guide text: text-xs (desktop), text-sm (mobile)

## Responsive Breakpoints

### Mobile (< 768px)
- Show info buttons
- Hide hover tooltips
- Use expandable guide panels
- Full-width cards

### Desktop (≥ 768px)
- Hide info buttons
- Show hover tooltips
- No expandable panels
- Max-width: 672px (2xl)

## Accessibility Features

### Keyboard Navigation
- Tab: Move between cards
- Enter/Space: Select card
- Tab: Move to info button (mobile)
- Enter/Space: Toggle guide panel

### Screen Reader
- Card: "Alarm, Keep Private, Level 1, Private record..."
- Info button: "Show more information about Alarm level"
- Guide panel: "Information: This creates a private record..."

### Focus States
- Outline: 2px solid purple-500
- Offset: 2px
- Border radius: matches card

---

**Design System**: Apple × Duolingo
**Component**: Behavior Severity Selector
**Status**: ✅ Implemented
**Last Updated**: April 5, 2026
