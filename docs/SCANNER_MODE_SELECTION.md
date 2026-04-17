# Scanner Mode Selection

## Overview
A premium, intelligent mode selection interface that dynamically shows available scanner modes based on the teacher's current context and permissions.

## Smart Permissions System

### Mode Availability Rules

#### 1. Attendance Mode
- **Available**: Only when teacher has a class in session RIGHT NOW
- **Reason**: Attendance must be taken during the actual class period
- **Check**: Queries current day/time against teacher's schedule
- **Disabled Message**: "No class in session right now"

#### 2. Exit Mode  
- **Available**: Always (global access)
- **Reason**: Teachers can issue exit passes to ANY student from ANY class
- **Use Case**: "I need Ahmed Salim to help with a technical project, even though I don't teach him"
- **Never Disabled**: This mode is always accessible

#### 3. Behavior Mode
- **Available**: Only if teacher teaches at least one class
- **Reason**: Teachers can only record behavior for students in classes they teach
- **Check**: Verifies teacher has assigned classes (not necessarily current)
- **Disabled Message**: "You must teach at least one class"

## Design Philosophy

### Visual Excellence
- **Smooth animations** - Subtle fade-in effects with staggered timing
- **Premium shadows** - Carefully crafted depth and elevation
- **Perfect spacing** - Consistent, breathable layout using design tokens
- **Gradient accents** - Beautiful color gradients for visual interest
- **Micro-interactions** - Responsive hover and press states
- **Disabled states** - Grayed out with lock icon and explanation

### User Experience
- **Context-aware** - Only shows modes that make sense right now
- **Clear feedback** - Disabled modes explain why they're unavailable
- **Intuitive navigation** - Back button and card interactions feel natural
- **Accessibility** - Proper touch targets and keyboard navigation
- **Bilingual support** - Seamless English/Arabic switching
- **Performance** - Optimized animations and minimal re-renders

## Architecture

### File Structure
```
src/features/scanner/mode-selection/
├── index.ts          # Clean exports
├── types.ts          # TypeScript definitions
├── config.ts         # Mode configuration
├── styles.ts         # Design system tokens
├── permissions.ts    # Smart permission checking
├── screen.tsx        # Main screen orchestration
├── header.tsx        # Minimal header component
├── title.tsx         # Title section
├── card.tsx          # Premium card with interactions
└── animation.tsx     # Fade-in animation wrapper
```

### Permission System
The `permissions.ts` module checks:
- Current day and time
- Teacher's schedule (class_sessions table)
- Active class sessions
- Teacher's assigned classes

Returns a `ModePermissions` object:
```typescript
{
  attendance: {
    available: boolean,
    reason?: string,
    currentClass?: { subject, grade, section, period }
  },
  exit: {
    available: true  // Always
  },
  behavior: {
    available: boolean,
    reason?: string,
    teachesClasses: boolean
  }
}
```

### Component Breakdown
Each component is small, focused, and single-responsibility:
- **Header** - 40 lines - Back navigation only
- **Title** - 35 lines - Heading and subtitle
- **Card** - 160 lines - Interactive card with disabled states
- **Animation** - 30 lines - Reusable fade-in wrapper
- **Screen** - 80 lines - Layout orchestration
- **Permissions** - 70 lines - Permission logic

## Features

### Interaction Design
- **Press feedback** - Scale transform on touch/click
- **Hover states** - Subtle overlay on desktop
- **Disabled states** - Reduced opacity, lock icon, no interaction
- **Smooth transitions** - 200ms cubic-bezier easing
- **Touch optimization** - Proper touch event handling

### Visual Design
- **Gradient icons** - Each mode has a unique gradient
- **Disabled styling** - Gray icon, reduced opacity, lock indicator
- **Consistent shadows** - Elevation changes on interaction
- **Typography scale** - Clear hierarchy with proper weights
- **Color system** - Uses CSS custom properties for theming

### Animation
- **Staggered entrance** - Cards fade in sequentially (50ms delay)
- **Subtle movement** - 8px translateY for depth
- **Performance** - GPU-accelerated transforms only

## Usage

### Navigation Flow
1. Teacher clicks scanner button
2. System checks current time and teacher schedule
3. Shows mode selection with appropriate modes enabled/disabled
4. Teacher selects available mode
5. Redirects to scanner with mode parameter

### Mode Paths
- `/dashboard/scanner` → Smart mode selection
- `/dashboard/scanner?mode=attendance` → Attendance scanner (if class active)
- `/dashboard/scanner?mode=exit` → Exit pass scanner (always available)
- `/dashboard/scanner?mode=behavior` → Behavior scanner (if teaches classes)

## Real-World Scenarios

### Scenario 1: During Class
- **Time**: 9:00 AM, teacher has Math class
- **Attendance**: ✅ Enabled - "Take attendance for Math Period 2"
- **Exit**: ✅ Enabled - "Issue exit pass to any student"
- **Behavior**: ✅ Enabled - "Record behavior for your students"

### Scenario 2: Between Classes
- **Time**: 10:30 AM, no active class
- **Attendance**: ❌ Disabled - "No class in session right now"
- **Exit**: ✅ Enabled - "Issue exit pass to any student"
- **Behavior**: ✅ Enabled - "Record behavior for your students"

### Scenario 3: Substitute Teacher
- **Context**: No assigned classes
- **Attendance**: ❌ Disabled - "No class in session right now"
- **Exit**: ✅ Enabled - "Issue exit pass to any student"
- **Behavior**: ❌ Disabled - "You must teach at least one class"

## Technical Excellence

✓ **Simple naming** - card.tsx, not mode-selection-card.tsx  
✓ **Small files** - Largest component is 160 lines  
✓ **Scalable** - Easy to add modes without refactoring  
✓ **Readable** - Clean code structure, easy to scan  
✓ **Maintainable** - Clear separation of concerns  
✓ **Smart** - Context-aware permissions  
✓ **Not over-engineered** - Complexity only where needed  

## Result
A mode selection screen that's not just beautiful, but intelligent - it understands the teacher's context and only shows what makes sense right now.
