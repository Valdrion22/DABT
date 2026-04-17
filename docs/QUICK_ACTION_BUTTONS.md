# Quick Action Buttons - Apple/Samsung Design

## Overview

The Quick Action Button component is designed to match the clean, minimal aesthetic of Apple and Samsung interfaces. It features a subtle background, clear iconography, and smooth animations.

## Design Specifications

### Visual Design
- **Background**: Subtle fill with 8% opacity (light mode) / 24% opacity (dark mode)
- **Border Radius**: 12px (iOS-style continuous curve)
- **Icon Size**: 24px (medium), 20px (small), 28px (large)
- **Label**: 12px font size, medium weight
- **Spacing**: 16px padding (medium size)

### Color Variants

#### Default (Gray)
- Icon: `rgba(0, 0, 0, 0.55)` (light) / `rgba(255, 255, 255, 0.55)` (dark)
- Background: `rgba(120, 120, 128, 0.08)` (light) / `rgba(120, 120, 128, 0.24)` (dark)

#### Purple
- Icon: `#AF52DE` (light) / `#BF5AF2` (dark)
- Background: `rgba(175, 82, 222, 0.08)` (light) / `rgba(175, 82, 222, 0.15)` (dark)

#### Blue
- Icon: `#007AFF` (light) / `#0A84FF` (dark)
- Background: `rgba(0, 122, 255, 0.08)` (light) / `rgba(10, 132, 255, 0.15)` (dark)

#### Green
- Icon: `#34C759` (light) / `#30D158` (dark)
- Background: `rgba(52, 199, 89, 0.08)` (light) / `rgba(48, 209, 88, 0.15)` (dark)

#### Orange
- Icon: `#FF9500` (light) / `#FF9F0A` (dark)
- Background: `rgba(255, 149, 0, 0.08)` (light) / `rgba(255, 159, 10, 0.15)` (dark)

#### Red
- Icon: `#FF3B30` (light) / `#FF453A` (dark)
- Background: `rgba(255, 59, 48, 0.08)` (light) / `rgba(255, 69, 58, 0.15)` (dark)

### Interaction States

#### Hover
- Background opacity increases by 4%
- Smooth 200ms transition

#### Active (Pressed)
- Scale: 0.96 (subtle press effect)
- Duration: 200ms

#### Focus
- 2px blue ring (`#007AFF`)
- 2px offset from button edge

#### Disabled
- Opacity: 40%
- Cursor: not-allowed
- No hover/active effects

## Usage

### Basic Example

```tsx
import { QuickActionButton } from '@/components/ui/quick-action-button';
import { Printer } from 'lucide-react';

<QuickActionButton
  icon={Printer}
  label="Print Codes"
  onClick={() => console.log('Clicked')}
/>
```

### With Color Variant

```tsx
<QuickActionButton
  icon={QrCode}
  label="Scan QR"
  variant="purple"
  onClick={() => handleScan()}
/>
```

### With Badge

```tsx
<QuickActionButton
  icon={Bell}
  label="Alerts"
  variant="orange"
  badge={3}
  onClick={() => showAlerts()}
/>
```

### Different Sizes

```tsx
<QuickActionButton
  icon={Settings}
  label="Settings"
  size="small"
/>

<QuickActionButton
  icon={Settings}
  label="Settings"
  size="medium"
/>

<QuickActionButton
  icon={Settings}
  label="Settings"
  size="large"
/>
```

### Disabled State

```tsx
<QuickActionButton
  icon={Printer}
  label="Print Codes"
  disabled
/>
```

## Layout Patterns

### Horizontal Row

```tsx
<div className="flex flex-wrap gap-4">
  <QuickActionButton icon={Printer} label="Print Codes" variant="purple" />
  <QuickActionButton icon={LogOut} label="Exit Scanner" />
  <QuickActionButton icon={Users} label="Students" variant="blue" />
  <QuickActionButton icon={MapPin} label="Where is Student" />
  <QuickActionButton icon={BarChart3} label="Reports" />
  <QuickActionButton icon={Settings} label="Settings" />
</div>
```

### Grid Layout

```tsx
<div className="grid grid-cols-3 gap-3">
  <QuickActionButton icon={Printer} label="Print Codes" variant="purple" />
  <QuickActionButton icon={LogOut} label="Exit Scanner" />
  <QuickActionButton icon={Users} label="Students" variant="blue" />
  <QuickActionButton icon={MapPin} label="Where is Student" />
  <QuickActionButton icon={BarChart3} label="Reports" />
  <QuickActionButton icon={Settings} label="Settings" />
</div>
```

### Responsive Grid

```tsx
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
  {/* Buttons */}
</div>
```

### In Card Container

```tsx
<div className="bg-white dark:bg-[#1C1C1E] rounded-[16px] p-6">
  <h3 className="text-[20px] font-semibold mb-4">Quick Actions</h3>
  <div className="grid grid-cols-3 gap-3">
    <QuickActionButton icon={Printer} label="Print Codes" variant="purple" />
    <QuickActionButton icon={LogOut} label="Exit Scanner" />
    <QuickActionButton icon={Users} label="Students" variant="blue" />
  </div>
</div>
```

## Props API

### QuickActionButtonProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | `LucideIcon` | Required | Icon component from lucide-react |
| `label` | `string` | Required | Label text displayed below icon |
| `variant` | `'default' \| 'purple' \| 'blue' \| 'green' \| 'orange' \| 'red'` | `'default'` | Color variant for the icon |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size variant |
| `badge` | `number \| boolean` | `undefined` | Show badge indicator (number or dot) |
| `disabled` | `boolean` | `false` | Disabled state |
| `onClick` | `() => void` | `undefined` | Click handler |
| `className` | `string` | `undefined` | Additional CSS classes |

## Accessibility

### Keyboard Navigation
- Fully keyboard accessible
- Tab to focus, Enter/Space to activate
- Visible focus ring (2px blue outline)

### Screen Readers
- Icon has `aria-hidden="true"` (decorative)
- Label provides accessible text
- Badge has descriptive `aria-label`

### Reduced Motion
- Respects `prefers-reduced-motion` media query
- Animations disabled for users who prefer reduced motion

### High Contrast
- Adapts to high contrast mode
- Maintains sufficient color contrast ratios

## Best Practices

### Do's ✅
- Use clear, concise labels (1-2 words)
- Choose appropriate color variants for action types
- Group related actions together
- Use badges sparingly for important notifications
- Maintain consistent sizing within a group

### Don'ts ❌
- Don't use long labels (>15 characters)
- Don't mix too many color variants in one group
- Don't overuse badges (creates visual noise)
- Don't use for primary CTAs (use full buttons instead)
- Don't disable without explanation

## Examples in Context

### Dashboard Quick Actions

```tsx
<section>
  <h2 className="text-[22px] font-semibold mb-4">Quick Actions</h2>
  <div className="grid grid-cols-3 gap-3">
    <QuickActionButton
      icon={QrCode}
      label="Scan QR"
      variant="purple"
      onClick={() => router.push('/scanner')}
    />
    <QuickActionButton
      icon={UserCheck}
      label="Attendance"
      variant="blue"
      onClick={() => router.push('/attendance')}
    />
    <QuickActionButton
      icon={Bell}
      label="Alerts"
      variant="orange"
      badge={unreadAlerts}
      onClick={() => setShowAlerts(true)}
    />
  </div>
</section>
```

### Scanner Actions

```tsx
<div className="flex gap-3">
  <QuickActionButton
    icon={Printer}
    label="Print Codes"
    variant="purple"
    onClick={handlePrint}
  />
  <QuickActionButton
    icon={LogOut}
    label="Exit Scanner"
    onClick={handleExit}
  />
  <QuickActionButton
    icon={Users}
    label="Students"
    variant="blue"
    onClick={handleShowStudents}
  />
</div>
```

### Settings Panel

```tsx
<div className="grid grid-cols-2 gap-3">
  <QuickActionButton
    icon={Bell}
    label="Notifications"
    variant="orange"
    badge={hasNewNotifications}
    onClick={() => setActiveTab('notifications')}
  />
  <QuickActionButton
    icon={Settings}
    label="Preferences"
    onClick={() => setActiveTab('preferences')}
  />
  <QuickActionButton
    icon={FileText}
    label="Reports"
    onClick={() => setActiveTab('reports')}
  />
  <QuickActionButton
    icon={AlertCircle}
    label="Help"
    variant="blue"
    onClick={() => setShowHelp(true)}
  />
</div>
```

## Demo Page

Visit `/dashboard/quick-actions-demo` to see all variants and examples in action.

## Related Components

- **Button**: For primary/secondary CTAs
- **IconButton**: For icon-only actions
- **NavigationItem**: For navigation links

## Design References

- [Apple Human Interface Guidelines - Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- [Samsung One UI - Action Buttons](https://developer.samsung.com/one-ui)
- [iOS Design Themes](https://developer.apple.com/design/human-interface-guidelines/ios/overview/themes/)

---

**Version**: 2.0.0
**Last Updated**: 2026-03-31
**Status**: Production Ready
