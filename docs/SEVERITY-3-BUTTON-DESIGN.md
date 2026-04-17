# Severity Level - 3 Button Compact Design

## Overview

Simplified the severity selector to 3 compact square buttons with just an icon and one-word label. Clean, visual, and Apple × Duolingo aesthetic.

## Visual Layout

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│   ┌──────────┐      ┌──────────┐      ┌──────────┐        │
│   │          │      │          │      │          │        │
│   │  ┌────┐  │      │  ┌────┐  │      │  ┌────┐  │        │
│   │  │ 🔔 │  │      │  │ 💬 │  │      │  │ ⚠️ │  │        │
│   │  └────┘  │      │  └────┘  │      │  └────┘  │        │
│   │          │      │          │      │          │        │
│   │  Alarm   │      │Notification│    │ Decision │        │
│   │          │      │          │      │          │        │
│   └──────────┘      └──────────┘      └──────────┘        │
│       ⓘ                 ⓘ                 ⓘ              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Button Specifications

### Layout
- **Grid**: 3 columns, equal width
- **Gap**: 12px between buttons
- **Aspect Ratio**: Square (1:1)
- **Border Radius**: 24px
- **Responsive**: Stacks on very small screens if needed

### Button Structure
```
┌────────────────┐
│                │
│   ┌────────┐   │  ← Icon container (64x64px)
│   │  Icon  │   │    Gradient background
│   └────────┘   │    Rounded 20px
│                │
│     Label      │  ← One word only
│                │    Bold, 16px
└────────────────┘
```

## Individual Button Designs

### 1. Alarm Button
```
┌──────────────────┐
│                  │
│   ┌──────────┐   │
│   │          │   │
│   │    🔔    │   │  Icon: Bell (32x32px)
│   │          │   │  Container: 64x64px
│   └──────────┘   │  Gradient: emerald-400 → teal-500
│                  │  Shadow: lg
│      Alarm       │  
│                  │  Label: Bold, emerald-900
└──────────────────┘

Default State:
- Background: white
- Border: 2px solid zinc-200
- Shadow: none

Selected State:
- Background: #E0FAF4 (mint)
- Border: 2px solid #00B894 (emerald)
- Shadow: xl
- Checkmark badge (top-right corner)
```

### 2. Notification Button
```
┌──────────────────┐
│                  │
│   ┌──────────┐   │
│   │          │   │
│   │    💬    │   │  Icon: MessageSquare (32x32px)
│   │          │   │  Container: 64x64px
│   └──────────┘   │  Gradient: orange-400 → amber-500
│                  │  Shadow: lg
│  Notification    │  
│                  │  Label: Bold, orange-900
└──────────────────┘

Default State:
- Background: white
- Border: 2px solid zinc-200
- Shadow: none

Selected State:
- Background: #FFF3E0 (peach)
- Border: 2px solid #FFA726 (orange)
- Shadow: xl
- Checkmark badge (top-right corner)
```

### 3. Decision Button
```
┌──────────────────┐
│                  │
│   ┌──────────┐   │
│   │          │   │
│   │    ⚠️    │   │  Icon: AlertTriangle (32x32px)
│   │          │   │  Container: 64x64px
│   └──────────┘   │  Gradient: red-400 → rose-500
│                  │  Shadow: lg
│    Decision      │  
│                  │  Label: Bold, red-900
└──────────────────┘

Default State:
- Background: white
- Border: 2px solid zinc-200
- Shadow: none

Selected State:
- Background: #FEF2F2 (pink)
- Border: 2px solid #EF4444 (red)
- Shadow: xl
- Checkmark badge (top-right corner)
```

## Selected State Indicator

```
┌──────────────────┐
│              ✓   │  ← Checkmark badge
│   ┌──────────┐   │    Position: absolute, -top-2, -right-2
│   │          │   │    Size: 32x32px
│   │    🔔    │   │    Background: severity color
│   │          │   │    Icon: white checkmark
│   └──────────┘   │    Shadow: lg
│                  │    Animation: scale from 0 to 1
│      Alarm       │  
│                  │
└──────────────────┘
```

## Info Button (Mobile)

```
┌──────────────────┐
│                  │
│   ┌──────────┐   │
│   │    🔔    │   │
│   └──────────┘   │
│                  │
│      Alarm       │
│                  │
└──────────────────┘
         ⓘ          ← Info button
                      Position: below button, centered
                      Size: 24x24px
                      Background: zinc-900
                      Icon: white info icon
                      Shadow: lg
```

## Hover Tooltip (Desktop)

```
┌──────────────────┐
│                  │
│   ┌──────────┐   │
│   │    🔔    │   │
│   └──────────┘   │
│                  │
│      Alarm       │
│                  │
└──────────────────┘
         ▲
         │
┌────────────────────────────────┐
│ Alarm                          │
│                                │
│ This creates a private record  │
│ only you can see. Good for     │
│ documenting minor issues or    │
│ first-time incidents. No       │
│ notifications are sent.        │
└────────────────────────────────┘

Tooltip Specs:
- Width: 256px (w-64)
- Background: zinc-900
- Text: white
- Padding: 16px
- Border radius: 16px
- Shadow: xl
- Arrow: 16x16px, centered, rotated 45deg
- Animation: fade-in + slide-up
```

## Mobile Guide Panel

```
[Buttons displayed normally]

[When info button tapped:]

┌─────────────────────────────────────────┐
│ ⓘ Alarm                                 │
│                                         │
│ This creates a private record only you  │
│ can see. Good for documenting minor     │
│ issues or first-time incidents. No      │
│ notifications are sent.                 │
└─────────────────────────────────────────┘

Panel Specs:
- Full width
- Background: severity bgColor
- Text: severity color
- Padding: 20px
- Border radius: 20px
- Margin top: 12px
- Animation: expand-down
```

## Animations

### Button Entrance
```javascript
initial: { opacity: 0, scale: 0.8 }
animate: { opacity: 1, scale: 1 }
transition: { 
  delay: index * 0.1,  // Staggered
  type: 'spring',
  stiffness: 200
}
```

### Hover Animation
```javascript
whileHover: { 
  scale: 1.05,
  y: -4
}
```

### Tap Animation
```javascript
whileTap: { 
  scale: 0.95
}
```

### Checkmark Badge
```javascript
initial: { scale: 0 }
animate: { scale: 1 }
transition: { type: 'spring', stiffness: 300 }
```

### Tooltip
```javascript
initial: { opacity: 0, y: 10 }
animate: { opacity: 1, y: 0 }
exit: { opacity: 0, y: 10 }
transition: { duration: 0.2 }
```

### Guide Panel
```javascript
initial: { opacity: 0, height: 0 }
animate: { opacity: 1, height: 'auto' }
exit: { opacity: 0, height: 0 }
transition: { duration: 0.3 }
```

## Responsive Behavior

### Desktop (≥768px)
- 3 buttons in a row
- Hover tooltips appear on hover
- No info buttons visible
- Buttons scale up on hover

### Mobile (<768px)
- 3 buttons in a row (if space allows)
- Info buttons visible below each button
- Tap info button to show guide panel
- Guide panel appears below all buttons
- Only one guide panel visible at a time

### Very Small Screens (<400px)
- Consider stacking buttons vertically
- Or reduce button size slightly
- Maintain aspect ratio

## Color Specifications

### Alarm (Green)
```css
Icon Container:
  background: linear-gradient(to bottom right, #34D399, #14B8A6)
  
Selected State:
  background: #E0FAF4
  border-color: #00B894
  
Label (selected):
  color: #00B894
  
Checkmark Badge:
  background: #00B894
```

### Notification (Orange)
```css
Icon Container:
  background: linear-gradient(to bottom right, #FB923C, #F59E0B)
  
Selected State:
  background: #FFF3E0
  border-color: #FFA726
  
Label (selected):
  color: #FFA726
  
Checkmark Badge:
  background: #FFA726
```

### Decision (Red)
```css
Icon Container:
  background: linear-gradient(to bottom right, #F87171, #F43F5E)
  
Selected State:
  background: #FEF2F2
  border-color: #EF4444
  
Label (selected):
  color: #EF4444
  
Checkmark Badge:
  background: #EF4444
```

## Spacing & Sizing

### Button
- Width: 100% of grid column
- Aspect ratio: 1:1 (square)
- Padding: 16px
- Border radius: 24px
- Border: 2px

### Icon Container
- Size: 64x64px
- Border radius: 20px
- Icon size: 32x32px
- Stroke width: 2.5px
- Shadow: lg

### Label
- Font size: 16px (text-base)
- Font weight: bold
- Margin top: 12px
- Text align: center

### Info Button
- Size: 24x24px
- Border radius: 9999px (full)
- Icon size: 14px
- Position: -8px below button

### Checkmark Badge
- Size: 32x32px
- Border radius: 9999px (full)
- Icon size: 20px
- Position: -8px top, -8px right
- Stroke width: 3px

## Accessibility

### Keyboard Navigation
- Tab: Move between buttons
- Enter/Space: Select button
- Tab: Move to info button (mobile)
- Enter/Space: Toggle guide panel

### Screen Reader
- Button: "Alarm, severity level 1, not selected"
- Button (selected): "Alarm, severity level 1, selected"
- Info button: "Show more information about Alarm level"
- Guide panel: "Information: This creates a private record..."

### Focus States
- Outline: 2px solid purple-500
- Offset: 2px
- Border radius: 24px

### Touch Targets
- Button: Minimum 88x88px (typically larger)
- Info button: 24x24px (acceptable for secondary action)

## Comparison: Before vs After

### Before (Card Layout)
```
┌─────────────────────────────────────────┐
│ [Icon] Level 1 — Keep Private      L1   │
│        Description text here...         │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│ [Icon] Level 2 — Share with Admin  L2   │
│        Description text here...         │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│ [Icon] Level 3 — Request Decision  L3   │
│        Description text here...         │
└─────────────────────────────────────────┘

- Vertical stack
- Lots of text
- Takes up vertical space
```

### After (3-Button Layout)
```
┌──────────┐  ┌──────────┐  ┌──────────┐
│  [Icon]  │  │  [Icon]  │  │  [Icon]  │
│          │  │          │  │          │
│  Alarm   │  │Notification│ │ Decision │
└──────────┘  └──────────┘  └──────────┘
     ⓘ            ⓘ            ⓘ

- Horizontal layout
- Minimal text
- Compact and scannable
- More visual
```

## Benefits

1. **Faster Scanning**: 3 buttons side-by-side, easy to compare
2. **More Visual**: Large icons make purpose clear
3. **Less Reading**: One-word labels, details on demand
4. **Cleaner**: Minimal design, Apple aesthetic
5. **Playful**: Duolingo-style with gradients and animations
6. **Mobile-Friendly**: Works great on small screens
7. **Accessible**: Hover tooltips (desktop) + info buttons (mobile)

---

**Design System**: Apple × Duolingo
**Component**: Behavior Severity Selector (3-Button Compact)
**Status**: ✅ Implemented
**Last Updated**: April 5, 2026
