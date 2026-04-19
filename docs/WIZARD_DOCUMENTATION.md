# Wizard System Documentation

This document describes the complete wizard system that was implemented for Exits and Behavior management. The wizards have been removed from the codebase, but this documentation preserves the design and functionality for future reference.

## Overview

The wizard system provided a multi-step guided interface for:
- **Exit Management**: Processing student exits (single or group)
- **Behavior Management**: Recording positive and negative behavior incidents

Both wizards shared common UI components and followed similar patterns.

---

## Shared Wizard Components

Located in: `src/features/shared/wizard/components/`

### 1. WizardHeader
**Purpose**: Floating header with progress bar and navigation

**Features**:
- Back button (X icon)
- Title and subtitle display
- Progress bar showing current step
- Optional points display
- Animated gradient progress bar
- Backdrop blur effect

**Props**:
- `title`: Main title text
- `subtitle`: Step indicator (e.g., "Step 1 of 3")
- `currentStep`: Current step number
- `totalSteps`: Total number of steps
- `onBack`: Back button handler
- `accentColor`: Theme color for progress bar
- `showPoints`: Toggle points display
- `points`: Points value to display

### 2. WizardFooter
**Purpose**: Fixed bottom navigation with action buttons

**Features**:
- Back button
- Continue button with gradient animation
- Disabled state when can't proceed
- Optional count display
- Backdrop blur effect
- Hover and active animations

**Props**:
- `onBack`: Back button handler
- `onContinue`: Continue button handler
- `canProceed`: Enable/disable continue button
- `continueText`: Custom continue button text
- `accentColor`: Theme color for continue button
- `showCount`: Toggle count display
- `count`: Count value to display

### 3. WizardModeSelection
**Purpose**: Initial step for selecting wizard mode (single vs group, positive vs negative)

**Features**:
- Large card-based selection
- Gradient backgrounds
- Icon display
- Description and examples
- Hover animations
- Badge display

**Props**:
- `title`: Main title
- `subtitle`: Description text
- `options`: Array of mode options with icon, gradient, examples
- `onSelect`: Selection handler
- `onBack`: Back button handler
- `badge`: Optional badge text

### 4. WizardScannerOverlay
**Purpose**: Full-screen QR code scanner overlay

**Features**:
- Camera scanner integration
- Scan mode toggle (single/multi)
- Scanned IDs tracking
- Instructions display
- Close button
- Switch to list view button

**Props**:
- `isOpen`: Show/hide overlay
- `onClose`: Close handler
- `onScan`: Scan result handler
- `mode`: Scanner mode (exit/behavior/attendance)
- `scanType`: Single or multi scan
- `scannedIds`: Set of scanned IDs
- `title`, `subtitle`, `instructions`: Display text
- `accentColor`: Theme color
- `selectedCount`: Number of selected items
- `showModeToggle`: Toggle scan mode switcher
- `onScanTypeChange`: Scan type change handler

---

## Exit Wizard

Located in: `src/features/exits/components/wizard/`

### Step 0: Mode Selection (`step-0-mode.tsx`)
**Purpose**: Choose between single or group exit

**Options**:
- **Single Exit**: One student at a time
  - Icon: User
  - Gradient: Orange (#FF9600 to #FF7A00)
  - Examples: Doctor visit, Early pickup, Individual exit
  
- **Group Exit**: Multiple students together
  - Icon: Users
  - Gradient: Purple (#A855F7 to #9333EA)
  - Examples: Field trip, Bus departure, Class activity

**Flow**: User selects mode → Proceeds to Step 1

### Step 1: Student Selection (`step-1-selection.tsx`)
**Purpose**: Select students for exit

**Features**:
- Search bar with real-time filtering
- Student list with avatars
- QR scanner button (top-right)
- Scanner overlay integration
- Single/multi selection based on mode
- Selected count display
- Student info: Name, Grade, Section

**Data Source**: Fetches from `apiService.getStudents()`

**Flow**: 
- List mode: Click students to select
- Scan mode: Scan QR codes
- Continue when at least one student selected

### Step 2: Destination Selection (`step-2-destinations.tsx`)
**Purpose**: Choose exit destinations and set durations

**Features**:
- Search bar for destinations
- Category filter tabs
- Destination cards with:
  - Icon and color coding
  - Name (English and Arabic)
  - Category label
  - Duration slider (5-240 minutes)
  - Quick duration buttons (15m, 30m, 60m, 120m)
  - Fine-tune buttons (±5 minutes)
  - Special notices (requires approval)
- Selected students preview (avatars)
- Expandable duration controls

**Destination Properties**:
- Icon types: droplet, heart, building, book, graduation, dumbbell, trophy, trees, laptop, flask, palette, music, mappin
- Color schemes: blue, red, purple, green, orange, cyan, indigo, pink
- Categories: Facilities, Medical, Academic, etc.

**Data Source**: Fetches from `apiService.getExitDestinations()`

**Flow**: Select destination(s) → Set duration → Continue

### Step 3: Assignment (`step-3-assignment.tsx`)
**Purpose**: Assign students to destinations (group mode only)

**Features**:
- Drag and drop interface
- Touch support for mobile
- Destination cards showing assigned students
- Unassigned students list
- Multi-select (double-click)
- Select all button
- Remove assignment button
- Visual feedback for selections

**Flow**: 
- Drag students to destinations
- All students must be assigned
- Continue when complete

**Note**: Skipped in single mode (auto-assigned)

### Step 4: Complete (`complete.tsx`)
**Purpose**: Success confirmation

**Features**:
- Confetti animation
- Success icon with pulse effect
- Summary cards by destination
- Student avatars grouped by destination
- Duration display
- Done button
- Notification message

**Flow**: Shows summary → User clicks Done → Returns to exits dashboard

---

## Behavior Wizard

Located in: `src/features/behavior/components/wizard/`

### Step 0: Type Selection (`step-0-type.tsx`)
**Purpose**: Choose positive or negative behavior

**Options**:
- **Positive Behavior**: Rewards and recognition
  - Icon: Star
  - Gradient: Green (#10B981 to #059669)
  - Examples: Excellent work, Helped others, Great participation
  
- **Negative Behavior**: Behavior correction
  - Icon: AlertTriangle
  - Gradient: Red (#EF4444 to #DC2626)
  - Examples: Disruption, Late to class, Incomplete work

**Flow**: User selects type → Proceeds to Step 1

### Step 1: Student Selection (`step-1-student.tsx`)
**Purpose**: Select students for behavior record

**Features**:
- Search bar with real-time filtering
- Student list with avatars (Arabic names)
- QR scanner button
- Behavior indicators (stars/faults)
- Multi-select support
- Selected count display
- Student detail sheet (optional)

**Behavior Summary**:
- Shows total stars (positive)
- Shows total faults (negative)
- Calculated from past incidents

**Data Source**: 
- Students: Supabase `students` table
- Incidents: Supabase `behavior_incidents` table

**Flow**: Select student(s) → Continue

### Step 2: Violation Selection (`step-2-violation.tsx`)
**Purpose**: Choose specific behavior type

**Positive Behaviors** (12 options):
- Excellent Participation (HandHeart, blue)
- Helped Classmate (Handshake, purple)
- Perfect Homework (FileCheck, green)
- Leadership (Crown, amber)
- Creativity (Palette, pink)
- Respectful Behavior (Heart, red)
- Perfect Attendance (Clock, blue)
- Excellent Teamwork (Users, indigo)
- Great Improvement (TrendingUp, green)
- Initiative (Lightbulb, amber)
- Kindness (HeartHandshake, green)
- Responsibility (CheckCircle2, blue)

**Negative Violations** (12 options):
- Talking During Class (MessageSquare, orange)
- Disrupting Classmates (Volume2, red)
- Using Phone (Smartphone, purple)
- No Materials (BookOpen, blue)
- Inappropriate Response (AlertCircle, amber)
- Cheating (FileText, red) - Serious
- Leaving Without Permission (DoorOpen, orange)
- Fighting (Swords, red) - Serious
- Bullying (Frown, red) - Serious
- Disrespecting Teacher (Ban, red) - Serious
- Vandalism (Hammer, orange) - Serious
- Smoking (Cigarette, gray) - Serious

**Features**:
- Grid layout (3-4 columns responsive)
- Icon with color coding
- Label in English
- Auto-advance on selection
- Selected student info card

**Flow**: Select violation → Auto-advances to Step 3

### Step 3: Severity Selection (`step-3-severity.tsx`)
**Purpose**: Set severity level and add notes

**Negative Severity Levels**:
1. **Warning** (Level 1, Amber)
   - Private record only
   - No notifications
   - For first-time/minor incidents
   
2. **Notify** (Level 2, Orange)
   - Admin sees in summary
   - No immediate action required
   - Review when convenient
   
3. **Decision** (Level 3, Red)
   - Immediate admin notification
   - Timer starts (24 hours)
   - Requires urgent intervention

**Positive Severity Levels**:
1. **1 Star** (Level 1, Green)
   - Small positive action
   - Badge: ⭐
   
2. **2 Stars** (Level 2, Emerald)
   - Notable achievement
   - Badge: ⭐⭐
   - Admin sees in summary
   
3. **3 Stars** (Level 3, Dark Green)
   - Outstanding achievement
   - Badge: ⭐⭐⭐
   - Special recognition triggered

**Features**:
- 3-button compact layout
- Icon with gradient background
- Multiple stars for positive (visual stacking)
- Expandable information section
- Notes textarea (200 char limit)
- Context strip (auto-filled):
  - Period number
  - Subject
  - Grade/Section
  - Room number
- Auto-advance on selection

**Flow**: Select severity → Add notes (optional) → Auto-advances to Step 4

### Step 4: Confirmation (`step-4-confirm.tsx`)
**Purpose**: Review and submit

**Features**:
- Summary card with all details:
  - Student info (Arabic and English)
  - Violation type
  - Severity level with badge
  - Notes
  - Context (period, subject, room)
- Points reward preview (+25 points)
- Pattern detection notice
- Level 3 escalation warning
- Submit button
- Back button

**Flow**: Review → Submit → Proceeds to Complete

### Step 5: Complete (`complete.tsx`)
**Purpose**: Success confirmation

**Features**:
- Confetti animation
- Success icon with pulse
- Points earned display (+25)
- Streak banner (5-day streak)
- Time badge (logged in 0:23)
- Action buttons:
  - Record another incident
  - Back to Dashboard
- Notification message (WhatsApp)

**Flow**: Shows success → User chooses next action

---

## Wizard Routes

### Exit Wizard Routes
- `/dashboard/exits/new?step=0` - Mode selection
- `/dashboard/exits/new?step=1` - Student selection
- `/dashboard/exits/new?step=2` - Destination selection
- `/dashboard/exits/new?step=3` - Assignment (group only)
- `/dashboard/exits/new?step=4` - Complete

### Behavior Wizard Routes
- `/dashboard/behavior/new?step=0` - Type selection
- `/dashboard/behavior/new?step=1` - Student selection
- `/dashboard/behavior/new?step=2` - Violation selection
- `/dashboard/behavior/new?step=3` - Severity selection
- `/dashboard/behavior/new?step=4` - Confirmation
- `/dashboard/behavior/new?step=5` - Complete

**Note**: Also available at `/dashboard/behavior/wizard` (alternative route)

---

## Design Patterns

### Navigation Flow
- URL-based step management using query parameters
- Back button support at every step
- Auto-advance on certain selections
- Step skipping for single-mode exits

### State Management
- Local state in page components
- Step-by-step data collection
- Validation before proceeding
- Submission at final step

### Visual Design
- Gradient backgrounds
- Backdrop blur effects
- Smooth animations (Framer Motion)
- Responsive layouts
- Touch-friendly interactions
- Color-coded by feature (Orange for exits, Purple/Green/Red for behavior)

### Data Integration
- Supabase for data fetching
- API service layer
- Real-time search/filtering
- Optimistic UI updates

### Accessibility
- Keyboard navigation
- Touch support
- Clear visual feedback
- Loading states
- Error handling

---

## Technical Details

### Dependencies
- React (useState, useEffect, useCallback)
- Next.js (useRouter, useSearchParams)
- Framer Motion (animations)
- Lucide React (icons)
- Canvas Confetti (celebration)
- Supabase Client
- Custom API services

### Performance Optimizations
- useMemo for filtered lists
- Debounced search
- Lazy loading
- Optimistic updates
- Cancelled requests on unmount

### Mobile Considerations
- Touch events for drag-and-drop
- Responsive grid layouts
- Scrollable content areas
- Fixed headers and footers
- Scanner overlay for QR codes

---

## Future Enhancements (Not Implemented)

- Bulk operations
- Draft saving
- Undo/redo
- Keyboard shortcuts
- Voice input
- Offline support
- Analytics tracking
- A/B testing
- Custom workflows
- Template system

---

## Removal Notes

All wizard files have been removed from the codebase. The routes `/dashboard/exits` and `/dashboard/behavior` remain functional. This documentation serves as a complete reference for the wizard system design and implementation.

**Files Removed**:
- All files in `src/features/shared/wizard/`
- All files in `src/features/exits/components/wizard/`
- All files in `src/features/behavior/components/wizard/`
- `/dashboard/exits/new/page.tsx`
- `/dashboard/behavior/new/page.tsx`
- `/dashboard/behavior/wizard/page.tsx`

**Routes Preserved**:
- `/dashboard/exits` - Main exits page
- `/dashboard/behavior` - Main behavior page
