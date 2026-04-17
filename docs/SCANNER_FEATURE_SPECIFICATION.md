# Scanner Feature - Complete UI/UX Specification

## 📱 Overview

The Scanner is a production-grade QR code scanning system for school management. It supports multiple use cases: attendance tracking, behavior recording, and exit permit verification. The scanner uses advanced computer vision to scan QR codes quickly and accurately.

---

## 🎯 Scanner Modes

### 1. **Attendance Scanner** (Primary Mode)
- **Purpose**: Take class attendance by scanning student QR codes
- **Icon**: UserCheck (✓ with person)
- **Color Theme**: Green (#58CC02) - Duolingo-inspired
- **Default Scan Mode**: Multi (batch scanning)
- **Access**: `/dashboard/scanner?mode=attendance&grade=X&section=Y&subject=Z&period=N`

### 2. **Behavior Scanner**
- **Purpose**: Scan a student to record behavior incident
- **Icon**: ClipboardCheck (clipboard with checkmark)
- **Color Theme**: Blue (#3B82F6)
- **Default Scan Mode**: Single
- **Access**: `/dashboard/scanner?mode=behavior`

### 3. **Exit Scanner**
- **Purpose**: Scan exit permits for students leaving school
- **Icon**: LogOut (exit arrow)
- **Color Theme**: Orange (#FF9600)
- **Default Scan Mode**: Single
- **Access**: `/dashboard/scanner?mode=exit`

### 4. **General Scanner**
- **Purpose**: Generic QR code scanning
- **Icon**: QrCode
- **Color Theme**: Purple (#A855F7)
- **Default Scan Mode**: Single
- **Access**: `/dashboard/scanner` or `/dashboard/scanner?mode=general`

---

## 🎨 Visual Design System

### Layout Structure
```
┌─────────────────────────────────────┐
│  Animated Gradient Background       │
│  ┌───────────────────────────────┐  │
│  │  Header Section               │  │
│  │  - Mode Icon (rounded square) │  │
│  │  - Title (English)            │  │
│  │  - Description                │  │
│  │  - Class Context (if present) │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │                               │  │
│  │   Camera Viewport             │  │
│  │   (Square, rounded corners)   │  │
│  │                               │  │
│  │   [Overlays inside viewport]  │  │
│  │   - Scan count badge (top)    │  │
│  │   - Metrics toggle (top-right)│  │
│  │   - Performance metrics       │  │
│  │   - Torch button (if dark)    │  │
│  │   - QR detection corners      │  │
│  │                               │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Instructions Text            │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Bottom Dock (Glassmorphic)   │  │
│  │  [Back] [Mode Toggle] [Menu]  │  │
│  │  [Student List] [Done Button] │  │
│  └───────────────────────────────┘  │
│  ─────────────────────────────────  │
│         Home Indicator              │
└─────────────────────────────────────┘
```

### Design Philosophy
- **Apple-inspired**: Clean, minimal, focus on content
- **Samsung-inspired**: Bold colors, feature-rich
- **Duolingo-inspired**: Friendly, gamified, encouraging
- **Glassmorphism**: Backdrop blur, translucent surfaces
- **Spring Animations**: Smooth, natural motion
- **Haptic Feedback**: Tactile responses on interactions

---

## 🔧 Core Features & User Actions

### A. Camera Viewport

#### Camera Initialization
1. **Permission Request**
   - User sees "Requesting camera access..." state
   - Browser prompts for camera permission
   - If denied: Shows "Camera access denied" with retry button
   - If error: Shows error message with troubleshooting

2. **Camera States**
   - `requesting`: Initial permission request
   - `denied`: User denied camera access
   - `loading`: Camera is initializing
   - `ready`: Camera is active and scanning
   - `error`: Camera failed to initialize

3. **Tap to Start** (iOS Safari requirement)
   - If browser blocks autoplay, shows overlay: "Tap to Start Camera"
   - User taps anywhere on viewport to activate camera
   - Overlay disappears, scanning begins

#### QR Code Detection
1. **Visual Feedback**
   - When QR detected: Green corners appear around QR code
   - Corners animate in (300ms in multi mode, 1000ms in single mode)
   - Haptic vibration (50ms) on successful scan
   - Scan count badge updates immediately

2. **Duplicate Prevention**
   - System tracks scanned student IDs
   - If same QR scanned again: No action, no vibration
   - Prevents accidental double-scanning

#### Low Light Detection
1. **Automatic Detection**
   - System analyzes video brightness every 2 seconds
   - If average luminance < 50: Shows "Low light" indicator
   - Indicator appears top-left in yellow

2. **Torch/Flashlight**
   - Torch button appears top-right when low light detected
   - User taps to toggle flashlight on/off
   - Button turns yellow when active
   - Only available if device supports torch

#### Performance Metrics (Developer Mode)
1. **Metrics Toggle**
   - Button in top-right corner (lightning bolt icon)
   - User taps to show/hide performance metrics
   - Updates every 500ms

2. **Metrics Display** (bottom overlay)
   - **FPS**: Frames per second (target: 60)
   - **Processing**: Decode time in milliseconds (target: <10ms)
   - **QR Codes**: Total codes detected in session
   - **Cache Hit**: Percentage of cached results (optimization metric)

---

### B. Scan Modes (Single vs Multi)

#### Single Scan Mode
- **Behavior**: Scan one student at a time
- **Visual**: "Scan" icon with "Single" label
- **Use Case**: Behavior incidents, exit permits, individual lookups
- **Detection**: Waits for QR, shows corners for 1 second, continues scanning
- **Speed**: Optimized for accuracy over speed

#### Multi Scan Mode
- **Behavior**: Scan multiple students rapidly
- **Visual**: Grid icon with "Multi" label
- **Use Case**: Class attendance (30+ students)
- **Detection**: Batch scanning, processes up to 40 codes per scan cycle
- **Speed**: Optimized for speed, can scan 10-15 meters away
- **Performance**: 60 FPS processing, <10ms decode time

#### Mode Toggle
1. **Collapsed State** (default)
   - Shows current mode only
   - Width: 28 (7rem)
   - User taps to expand

2. **Expanded State**
   - Shows both Single and Multi options
   - Width: 48 (12rem)
   - User taps desired mode
   - Collapses automatically after selection

3. **Animation**
   - Smooth width transition (300ms ease-out)
   - iOS-inspired segmented control design
   - Active mode has white background with shadow
   - Inactive mode has gray text

---

### C. Bottom Dock Controls

#### Layout
```
┌─────────────────────────────────────┐
│  [Back]  [Mode Toggle]  [Menu]      │  ← Top Row
│  [Student List: 15/30]  [Done]      │  ← Bottom Row
└─────────────────────────────────────┘
```

#### 1. Back Button
- **Icon**: Arrow left
- **Position**: Top-left
- **Action**: Exit scanner
- **Confirmation**: If students scanned, shows alert:
  - "You have scanned X student(s). Are you sure you want to exit?"
  - User can Cancel or Confirm
- **Navigation**: Returns to mode's return path
  - Attendance → `/dashboard/attendance`
  - Behavior → `/dashboard/behavior`
  - Exit → `/dashboard/exits`
  - General → `/dashboard`

#### 2. Mode Toggle
- **Position**: Top-center
- **Action**: Switch between Single/Multi scanning
- **See**: "Scan Modes" section above

#### 3. Menu Button
- **Icon**: Three vertical dots
- **Position**: Top-right
- **Action**: Opens options menu (currently logs to console)
- **Future**: Settings, help, report issue

#### 4. Student List Button
- **Icon**: Users icon
- **Label**: "X/Y" (scanned/total) + percentage
- **Example**: "15/30 (50%)"
- **Color**: Purple gradient with shadow
- **Action**: Opens student list view
- **Navigation**: `/dashboard/scanner/student-list`
- **Purpose**: Review scanned students, manually edit attendance

#### 5. Done Button
- **Icon**: Checkmark
- **Label**: "Done"
- **Color**: Green gradient (when enabled), Gray (when disabled)
- **States**:
  - **Disabled**: No students scanned (gray, no interaction)
  - **Enabled**: At least 1 student scanned (green, clickable)
- **Action**: Complete scanning session
  - Shows "Saving..." overlay
  - Saves data to database
  - Shows success/error alert
  - Navigates back to origin page

---

## 📊 Scan Count Overlay

### Display
- **Position**: Top-center of viewport
- **Visibility**: Only shows when count > 0
- **Animation**: Fades in, slides from top (300ms)

### Content
```
┌─────────────────────────────────┐
│  ● 15 / 30 scanned  │  50%      │
└─────────────────────────────────┘
```

- **Pulse Dot**: Animated white circle (indicates active scanning)
- **Count**: "X / Y scanned" in bold white text
- **Percentage**: Completion percentage
- **Background**: Mode's accent color (semi-transparent)
- **Border**: Solid accent color (2px)
- **Effect**: Glassmorphic backdrop blur

---

## 📝 Instructions Section

### Dynamic Text
Instructions change based on mode and scan type:

#### Attendance Mode
- **Multi**: "Position QR codes within frame • Scan multiple students quickly"
- **Single**: "Center QR code in frame • Scan one student at a time"

#### Behavior Mode
- "Scan student QR code • Then record behavior details"

#### Exit Mode
- "Scan exit permit QR code • Verify student information"

#### General Mode
- "Position QR code within the frame to scan"

### Secondary Text
- "Use controls below to switch modes or complete scanning"
- Always visible below primary instructions
- Gray color, smaller font

---

## 🎬 User Workflows

### Workflow 1: Taking Attendance (Most Common)

#### Step 1: Navigate to Scanner
- Teacher opens attendance page
- Selects class (Grade 10-A, Math, Period 3)
- Clicks "Take Attendance" button
- System navigates to: `/dashboard/scanner?mode=attendance&grade=10&section=A&subject=Math&period=3&sessionId=abc123`

#### Step 2: Scanner Opens
- Shows green-themed header with "Attendance Scanner"
- Displays class context: "Grade 10 - A", "Math", "Period 3"
- Camera initializes automatically
- Default mode: Multi (for fast scanning)

#### Step 3: Scanning Students
- Teacher holds device toward students
- Students hold up QR code cards/badges
- System scans multiple QR codes simultaneously
- Each successful scan:
  - Shows green corners around QR
  - Vibrates device (haptic feedback)
  - Updates count: "1/30", "2/30", "3/30"...
  - Prevents duplicate scans

#### Step 4: Monitor Progress
- Scan count badge shows: "25/30 (83%)"
- Teacher can see 25 students scanned, 5 remaining
- Purple "Student List" button shows count

#### Step 5: Review (Optional)
- Teacher taps "Student List" button
- Opens list showing:
  - ✅ Present students (green checkmarks)
  - ❌ Absent students (red X marks)
- Teacher can manually toggle attendance:
  - Tap absent student → Mark present
  - Tap present student → Mark absent
- Returns to scanner

#### Step 6: Complete
- Teacher taps green "Done" button
- System shows "Saving Attendance..." overlay
- Saves to database with session ID
- Shows success alert: "✅ Attendance saved! 25 present, 5 absent"
- Navigates back to `/dashboard/attendance`

---

### Workflow 2: Recording Behavior Incident

#### Step 1: Navigate to Scanner
- Teacher/admin opens behavior page
- Clicks "Record Incident" button
- System navigates to: `/dashboard/scanner?mode=behavior`

#### Step 2: Scanner Opens
- Shows blue-themed header with "Behavior Scanner"
- Default mode: Single (one student at a time)
- No class context shown

#### Step 3: Scan Student
- Teacher points camera at student's QR code
- System detects and validates QR
- Shows corners for 1 second
- Vibrates on success

#### Step 4: Navigate to Behavior Form
- System automatically navigates to behavior recording form
- Pre-fills student information
- Teacher enters incident details, severity, etc.

---

### Workflow 3: Exit Permit Verification

#### Step 1: Navigate to Scanner
- Security/admin opens exits page
- Clicks "Scan Exit Permit"
- System navigates to: `/dashboard/scanner?mode=exit`

#### Step 2: Scanner Opens
- Shows orange-themed header with "Exit Scanner"
- Default mode: Single
- Instructions: "Scan exit permit QR code"

#### Step 3: Scan Permit
- Student presents exit permit QR code
- System scans and validates
- Shows permit details
- Confirms student can leave

---

## ✏️ Post-Scan Editing (Student List Feature)

### Accessing Student List
- During scanning, tap purple "Student List" button
- Opens: `/dashboard/scanner/student-list`

### Student List View

#### Layout
```
┌─────────────────────────────────────┐
│  ← Back to Scanner                  │
│                                     │
│  Attendance: 25/30 (83%)            │
│                                     │
│  ✅ PRESENT (25)                    │
│  ┌─────────────────────────────┐   │
│  │ ✓ Ahmed Ali          [Photo]│   │ ← Tap to mark absent
│  │ ✓ Fatima Hassan     [Photo]│   │
│  │ ✓ Mohammed Khalid   [Photo]│   │
│  └─────────────────────────────┘   │
│                                     │
│  ❌ ABSENT (5)                      │
│  ┌─────────────────────────────┐   │
│  │ ✗ Sara Ahmed        [Photo]│   │ ← Tap to mark present
│  │ ✗ Omar Ibrahim      [Photo]│   │
│  └─────────────────────────────┘   │
│                                     │
│  [Save Changes] [Back to Scanner]  │
└─────────────────────────────────────┘
```

### Features

#### 1. View All Students
- **Present Section**: Green checkmarks, students who were scanned
- **Absent Section**: Red X marks, students not scanned
- **Student Cards**: Show name, photo, student ID
- **Sorting**: Alphabetical by name

#### 2. Manual Toggle Attendance
**Mark Absent → Present:**
- User taps on absent student card
- Card animates from Absent section to Present section
- Checkmark appears
- Count updates: "26/30 (87%)"

**Mark Present → Absent:**
- User taps on present student card
- Card animates from Present section to Absent section
- X mark appears
- Count updates: "24/30 (80%)"

#### 3. Search/Filter
- Search bar at top
- Filter by name or student ID
- Real-time filtering

#### 4. Bulk Actions (Future)
- "Mark All Present" button
- "Mark All Absent" button
- Select multiple students

#### 5. Save Changes
- **Auto-save**: Changes save automatically as user toggles
- **Manual Save**: "Save Changes" button at bottom
- **Confirmation**: Shows toast notification on save

#### 6. Return to Scanner
- "Back to Scanner" button
- Returns to camera view
- Preserves all changes
- Can continue scanning more students

---

## 🔄 Data Flow

### Attendance Mode Data Flow

```
1. Scanner Page
   ↓
2. Scan QR Codes → Store in Set<studentId>
   ↓
3. User taps "Done"
   ↓
4. POST /api/scanner/attendance
   {
     sessionId: "abc123",
     studentIds: ["S001", "S002", ...],
     classData: {
       grade: "10",
       section: "A",
       subject: "Math",
       period: 3
     }
   }
   ↓
5. Server saves to database:
   - Creates/updates attendance session
   - Marks students as present
   - Marks non-scanned students as absent
   ↓
6. Returns success response
   ↓
7. Shows alert to user
   ↓
8. Navigates back to attendance page
```

### Student List Editing Flow

```
1. Scanner → Tap "Student List"
   ↓
2. Fetch class roster from database
   ↓
3. Display Present/Absent sections
   ↓
4. User toggles student status
   ↓
5. Update local state immediately (optimistic UI)
   ↓
6. Auto-save to database (debounced)
   ↓
7. User returns to scanner
   ↓
8. Updated counts reflected in scanner
```

---

## 🎯 Performance Specifications

### Scanner Engine
- **Decode Time**: <10ms per QR code
- **Frame Rate**: 60 FPS processing
- **Batch Capacity**: 40+ codes per scan cycle
- **Detection Range**: 10-15 meters
- **Cache Hit Rate**: 80%+ (reduces redundant processing)

### Camera Requirements
- **Resolution**: 1920x1080 (ideal), max 1920x1080
- **Frame Rate**: 30 FPS (ideal)
- **Facing Mode**: Environment (rear camera)
- **HTTPS Required**: Camera API requires secure context

### Browser Compatibility
- ✅ iOS Safari 14+
- ✅ Android Chrome 90+
- ✅ Desktop Chrome/Edge/Firefox
- ⚠️ Requires HTTPS (except localhost)

---

## 🎨 Color Themes by Mode

### Attendance (Green)
- Primary: `#58CC02`
- Gradient: `from-[#58CC02] via-[#6FE003] to-[#58CC02]`
- Glow: `shadow-[0_0_40px_rgba(88,204,2,0.3)]`

### Behavior (Blue)
- Primary: `#3B82F6`
- Gradient: `from-[#3B82F6] via-[#60A5FA] to-[#3B82F6]`
- Glow: `shadow-[0_0_40px_rgba(59,130,246,0.3)]`

### Exit (Orange)
- Primary: `#FF9600`
- Gradient: `from-[#FF9600] via-[#FFB84D] to-[#FF9600]`
- Glow: `shadow-[0_0_40px_rgba(255,150,0,0.3)]`

### General (Purple)
- Primary: `#A855F7`
- Gradient: `from-[#A855F7] via-[#C084FC] to-[#A855F7]`
- Glow: `shadow-[0_0_40px_rgba(168,85,247,0.3)]`

---

## 📱 Responsive Design

### Mobile (Primary Target)
- Full-screen experience
- Camera viewport: Square, max-width 28rem (448px)
- Touch-optimized buttons (min 44x44px)
- Bottom dock: Fixed, safe-area aware
- Haptic feedback on interactions

### Tablet
- Larger viewport (max-width 36rem)
- Same layout, scaled up
- Optimized for handheld use

### Desktop
- Centered layout
- Max-width container
- Keyboard shortcuts (future)
- Mouse hover states

---

## ♿ Accessibility

### ARIA Labels
- All buttons have descriptive `aria-label`
- Mode toggle: `role="radiogroup"`
- Mode options: `role="radio"`, `aria-checked`
- Done button: `aria-disabled` when inactive

### Keyboard Navigation
- Tab through all interactive elements
- Enter/Space to activate buttons
- Escape to go back (future)

### Screen Readers
- Announces scan count updates
- Announces mode changes
- Announces completion status

### Visual
- High contrast mode support
- Focus indicators on all interactive elements
- Color is not the only indicator (icons + text)

---

## 🚨 Error Handling

### Camera Errors
1. **Permission Denied**
   - Shows: "Camera access denied"
   - Action: "Grant Permission" button
   - Guidance: "Enable camera in browser settings"

2. **Camera Not Available**
   - Shows: "Camera not available"
   - Reason: No camera device found
   - Action: "Retry" button

3. **HTTPS Required**
   - Shows: "Camera requires HTTPS"
   - Guidance: "Run: npm run dev:https"
   - Technical explanation for developers

4. **Browser Not Supported**
   - Shows: "Camera API not supported"
   - Guidance: "Use Chrome, Safari, or Edge"

### Scanning Errors
1. **Invalid QR Code**
   - Silently ignored (no visual feedback)
   - Only valid student QR codes trigger actions

2. **Network Error (Save Failed)**
   - Shows alert: "❌ Failed to save attendance. Please try again."
   - Data preserved in memory
   - User can retry "Done" button

3. **Session Expired**
   - Shows alert: "Session expired. Please start a new session."
   - Navigates back to origin page

---

## 🔮 Future Enhancements

### Planned Features
1. **Offline Mode**: Cache scans, sync when online
2. **Bulk Edit**: Select multiple students in list view
3. **Export**: Download attendance as CSV/PDF
4. **History**: View past scanning sessions
5. **Analytics**: Scan speed, accuracy metrics
6. **Voice Feedback**: Audio confirmation of scans
7. **Multi-language**: Arabic interface support
8. **QR Generation**: Generate student QR codes in-app

### Advanced Features
1. **Face Recognition**: Supplement QR scanning
2. **NFC Support**: Tap student cards
3. **Barcode Support**: Scan 1D barcodes
4. **Smart Suggestions**: "Did you mean to mark X absent?"
5. **Attendance Patterns**: Alert for unusual absences

---

## 📋 Summary for UI/UX Designer

### Key User Actions
1. **Open Scanner** → Camera initializes automatically
2. **Scan QR Codes** → Point camera, system detects automatically
3. **Switch Modes** → Tap mode toggle (Single ↔ Multi)
4. **View Progress** → Scan count badge updates in real-time
5. **Review List** → Tap "Student List" to see all students
6. **Edit Attendance** → Tap students to toggle present/absent
7. **Complete** → Tap "Done" to save and exit
8. **Go Back** → Tap "Back" to cancel (with confirmation)

### Design Priorities
1. **Speed**: Multi-mode scans 30+ students in seconds
2. **Accuracy**: Duplicate prevention, validation
3. **Feedback**: Visual (corners), haptic (vibration), count updates
4. **Flexibility**: Switch modes, edit after scanning
5. **Polish**: Smooth animations, glassmorphic design
6. **Accessibility**: ARIA labels, keyboard support, high contrast

### Mobile-First
- Full-screen immersive experience
- Touch-optimized controls
- Haptic feedback
- iOS safe-area support
- Android back button handling

---

## 📞 Technical Contact

For implementation questions or design clarifications, refer to:
- **Scanner Engine**: `src/lib/scanner/index.ts`
- **UI Components**: `src/features/scanner/`
- **Mode Config**: `src/features/scanner/config/modes.ts`
- **API Routes**: `src/app/api/scanner/`

---

**Document Version**: 1.0  
**Last Updated**: 2026-04-17  
**Status**: Complete & Ready for Design
