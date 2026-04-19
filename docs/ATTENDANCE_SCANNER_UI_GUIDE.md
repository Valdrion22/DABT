# Attendance Scanner UI Guide

## Visual Flow

```
┌─────────────────────────────────────────┐
│  ╔═══════════════════════════════════╗  │
│  ║  [X]    Grade 10-A    [ ]         ║  │  ← Header (glassmorphism)
│  ║                                   ║  │
│  ║  🟢 28  │  🔴 2  │  93%           ║  │  ← Stats Bar
│  ╚═══════════════════════════════════╝  │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │                                    │ │
│  │         📷 CAMERA VIEWPORT         │ │  ← Scanner
│  │                                    │ │
│  │     [QR Code Detection Area]      │ │
│  │                                    │ │
│  │                                    │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ╔═══════════════════════════════════╗  │
│  ║                                   ║  │
│  ║    ┌─────────────────┐            ║  │  ← Mode Switcher
│  ║    │ ⚡ Multi  ···  │            ║  │    (long-press)
│  ║    └─────────────────┘            ║  │
│  ║                                   ║  │
│  ║  ┌──────────────┐  ┌──────────┐  ║  │  ← Action Buttons
│  ║  │ 👥 Students  │  │ ✓ Done   │  ║  │
│  ║  │   (28/30)    │  │          │  ║  │
│  ║  └──────────────┘  └──────────┘  ║  │
│  ╚═══════════════════════════════════╝  │  ← Bottom Dock
└─────────────────────────────────────────┘
```

## Mode Switcher States

### Collapsed (Default)
```
┌─────────────────┐
│ ⚡ Multi  ···  │  ← Shimmer effect
└─────────────────┘
     ↓ Long press (500ms)
```

### Expanded
```
┌──────────────────────────────┐
│  ┌──────┐    ┌──────────┐   │
│  │ ⚡ S │    │ ⚡⚡ Multi │   │  ← Selected (white bg)
│  └──────┘    └──────────┘   │
│   Single        Multi        │
└──────────────────────────────┘
```

## Student List Sheet

```
┌─────────────────────────────────────────┐
│              ─────                       │  ← Drag Handle
│                                          │
│  Student List                      [X]   │  ← Header
│  30 students                             │
│                                          │
│  🟢 28 Present │ 🔴 2 Absent │ 93%      │  ← Stats
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  🔍 Search...                      │ │  ← Search
│  └────────────────────────────────────┘ │
│                                          │
│  [  All (30)  ] [ Present (28) ] [ Absent (2) ]  ← Filters
│                                          │
│  ┌────────────────────────────────────┐ │
│  │ ✓  Ahmed Ali          10:23 AM     │ │  ← Present
│  └────────────────────────────────────┘ │
│  ┌────────────────────────────────────┐ │
│  │ ✓  Sara Mohammed      10:24 AM     │ │
│  └────────────────────────────────────┘ │
│  ┌────────────────────────────────────┐ │
│  │ ✗  Fatima Hassan                   │ │  ← Absent (clickable)
│  └────────────────────────────────────┘ │
│       ↓ Click to expand                  │
│  ┌────────────────────────────────────┐ │
│  │ ✗  Fatima Hassan                   │ │
│  │                                    │ │
│  │  ┌──────────────────────────────┐ │ │
│  │  │ 📷 Scan QR to Mark Present   │ │ │  ← Action Button
│  │  └──────────────────────────────┘ │ │
│  └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

## Nested Scanner (Mark Absent as Present)

```
┌─────────────────────────────────────────┐
│  ╔═══════════════════════════════════╗  │
│  ║  [X]   Mark Present   [ ]         ║  │  ← Header
│  ║       Fatima Hassan               ║  │  ← Student Name
│  ╚═══════════════════════════════════╝  │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │                                    │ │
│  │         📷 CAMERA VIEWPORT         │ │  ← Dedicated Scanner
│  │                                    │ │
│  │   Scan student QR to mark present │ │  ← Instructions
│  │                                    │ │
│  │                                    │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ╔═══════════════════════════════════╗  │
│  ║                                   ║  │
│  ║         [Cancel]                  ║  │  ← Cancel Button
│  ║                                   ║  │
│  ╚═══════════════════════════════════╝  │
└─────────────────────────────────────────┘
```

## Color Palette

### Primary Colors
- **Purple**: `#8B5CF6` (primary actions)
- **Emerald**: `#10B981` (present/success)
- **Red**: `#EF4444` (absent/error)
- **White**: `#FFFFFF` (text on dark)
- **Black**: `#000000` (backgrounds)

### Glassmorphism
- Background: `rgba(255, 255, 255, 0.1)`
- Backdrop Blur: `20px`
- Border: `rgba(255, 255, 255, 0.2)`

### Gradients
- **Header**: `from-black/90 via-black/60 to-transparent`
- **Dock**: `from-black/90 via-black/60 to-transparent`
- **Done Button**: `from-emerald-500 to-emerald-600`
- **Mode Button**: `from-purple-500 to-violet-600`

## Typography

### Font Families
- **Primary**: System UI, SF Pro, Segoe UI
- **Arabic**: Cairo, Almarai
- **Monospace**: SF Mono, Monaco (for numbers)

### Font Sizes
- **Header Title**: `text-lg` (18px)
- **Stats**: `text-sm` (14px)
- **Button Text**: `text-sm` (14px)
- **Student Name**: `text-base` (16px)
- **Student ID**: `text-sm` (14px)

### Font Weights
- **Bold**: `font-bold` (700)
- **Semibold**: `font-semibold` (600)
- **Medium**: `font-medium` (500)

## Spacing

### Padding
- **Container**: `p-4` (16px)
- **Cards**: `p-4` (16px)
- **Buttons**: `px-6 py-3` (24px, 12px)

### Gaps
- **Stack**: `space-y-3` (12px)
- **Inline**: `gap-2` (8px)
- **Large**: `gap-4` (16px)

### Border Radius
- **Small**: `rounded-lg` (8px)
- **Medium**: `rounded-xl` (12px)
- **Large**: `rounded-2xl` (16px)
- **Full**: `rounded-full` (9999px)

## Animations

### Timing Functions
- **Spring**: `type: "spring", damping: 30, stiffness: 300`
- **Ease Out**: `ease: [0.22, 1, 0.36, 1]`
- **Linear**: `ease: "linear"`

### Durations
- **Fast**: `150ms` (hover states)
- **Normal**: `300ms` (transitions)
- **Slow**: `500ms` (long press)
- **Loop**: `2000ms` (pulse effects)

### Effects
- **Shimmer**: Horizontal gradient scroll
- **Pulse**: Scale + opacity loop
- **Breathe**: Subtle scale animation
- **Slide**: Y-axis translation
- **Fade**: Opacity transition

## Interaction States

### Buttons
- **Default**: Base styling
- **Hover**: Scale 1.02, brightness increase
- **Active**: Scale 0.96
- **Disabled**: Opacity 0.5, cursor not-allowed
- **Loading**: Spinner animation

### Cards
- **Default**: Border, shadow
- **Hover**: Border color change, shadow increase
- **Active**: Scale 0.98
- **Expanded**: Height animation

### Mode Switcher
- **Collapsed**: Shimmer effect
- **Long Press**: Expansion animation
- **Selected**: White background
- **Unselected**: Transparent background

## Responsive Breakpoints

```css
/* Mobile First */
sm: 640px   /* Small devices */
md: 768px   /* Tablets */
lg: 1024px  /* Laptops */
xl: 1280px  /* Desktops */
2xl: 1536px /* Large screens */
```

## Accessibility

### ARIA Labels
- Close button: "Close scanner"
- Mode button: "Switch scanning mode"
- Student list: "Open student list"
- Done button: "Save attendance"

### Keyboard Navigation
- `Esc`: Close modals/sheets
- `Tab`: Navigate between elements
- `Enter`: Activate buttons
- `Space`: Toggle selections

### Touch Targets
- Minimum size: `44x44px`
- Spacing: `8px` between targets
- Visual feedback on touch

## Performance Targets

- **First Paint**: < 1s
- **Interactive**: < 2s
- **Animation FPS**: 60fps
- **Scanner Latency**: < 100ms
- **List Scroll**: Smooth 60fps

---

**Design System Version**: 1.0.0
**Last Updated**: 2026-04-19
