# Scanner Page Redesign - Complete Implementation Plan

**Project**: Dabt Scanner Redesign  
**Version**: 2.0  
**Timeline**: 14 days  
**Status**: Planning Phase

---

## Executive Summary

Complete redesign of the scanner page with iOS-style interactions, multi-mode support, and comprehensive URL parameter system. The new scanner will support 8 different modes (attendance, exit, return, trust_verify, transfer, bus_checkin, emergency_locate, card_issue) with smooth animations, offline capability, and Arabic-first UI.

### Key Features
- iOS-style mode toggle (single/multi scan)
- Camera viewport with ZXing QR detection
- Bottom dock with mode toggle, student list, and done button
- Student list sheet with all/present/absent tabs
- Mode-specific result sheets
- URL parameter deep linking
- Offline-first with IndexedDB persistence
- Dev mode with camera simulation

---

## Table of Contents

1. [Phase 1: Cleanup & Foundation](#phase-1-cleanup--foundation)
2. [Phase 2: Core Camera & QR Detection](#phase-2-core-camera--qr-detection)
3. [Phase 3: Dock Bar & Mode Toggle](#phase-3-dock-bar--mode-toggle)
4. [Phase 4: Student List Sheet](#phase-4-student-list-sheet)
5. [Phase 5: URL Parameter System](#phase-5-url-parameter-system)
6. [Phase 6: Scan Result Sheets](#phase-6-scan-result-sheets)
7. [Phase 7: Animations & Micro-interactions](#phase-7-animations--micro-interactions)
8. [Phase 8: Session Management](#phase-8-session-management)
9. [Phase 9: Edge Cases & States](#phase-9-edge-cases--states)
10. [Phase 10: Testing & Polish](#phase-10-testing--polish)
11. [Phase 11: Integration & Deployment](#phase-11-integration--deployment)

---

## Phase 1: Cleanup & Foundation

**Duration**: Day 1  
**Goal**: Remove old scanner implementation and set up new architecture

### Step 1.1: Delete Current Scanner Implementation

**Files to Delete**:
```
apps/web/src/app/scan/page.tsx
apps/web/src/app/scan/scanner.css
apps/web/public/scan.html
apps/web/src/components/scanner/ (entire directory)
apps/web/src/lib/store/scanner-store.ts
apps/web/src/lib/i18n/scanner-translations.ts
apps/web/src/lib/schemas/scanner-schemas.ts
apps/web/src/lib/constants/scanner-constants.ts
```

**Verification**:
- [ ] All scanner files deleted
- [ ] No import errors in other files
- [ ] Git status shows clean deletion

### Step 1.2: Create New File Structure

**Directory Structure**:
```
apps/web/src/app/scanner/
├── page.tsx                          # Main scanner page with URL param parsing
├── layout.tsx                        # Scanner-specific layout (fullscreen)
└── scanner.css                       # Scanner-specific styles

apps/web/src/components/scanner/
├── camera/
│   ├── camera-viewport.tsx          # Main camera view with ZXing integration
│   ├── camera-overlay.tsx           # QR detection brackets, scan line
│   ├── camera-permissions.tsx       # Permission request UI
│   └── camera-simulator.tsx         # Dev mode camera simulation
├── dock/
│   ├── scanner-dock.tsx             # Bottom dock bar
│   ├── mode-toggle.tsx              # iOS-style mode toggle (single/multi)
│   ├── student-list-button.tsx      # Student list button
│   └── done-button.tsx              # Done/complete button
├── sheets/
│   ├── student-result-sheet.tsx     # Bottom sheet for scan results
│   ├── student-list-sheet.tsx       # Student list (all/present/absent)
│   ├── session-summary-sheet.tsx    # Session complete summary
│   └── sheet-container.tsx          # Reusable sheet wrapper with drag
├── overlays/
│   ├── scan-success-overlay.tsx     # Green flash + floating chips
│   ├── scan-error-overlay.tsx       # Red flash + error capsule
│   ├── sweep-progress.tsx           # "12/30" counter for sweep mode
│   └── status-capsules.tsx          # Floating status messages
├── cards/
│   ├── student-card.tsx             # Student info card (reusable)
│   ├── attendance-rings.tsx         # 3 circular progress rings
│   ├── exit-destination-grid.tsx    # 2x2 destination tiles
│   ├── return-summary-card.tsx      # Return duration + status
│   └── trust-verify-card.tsx        # 2-witness verification UI
└── dev/
    ├── dev-panel.tsx                # Dev mode controls
    └── dev-student-picker.tsx       # Student simulation dropdown

apps/web/src/lib/scanner/
├── types.ts                         # All scanner TypeScript types
├── url-params.ts                    # URL parameter parsing & validation
├── session-manager.ts               # Session state management
├── qr-decoder.ts                    # ZXing wrapper + HMAC validation
├── animations.ts                    # Animation sequences & timings
├── haptics.ts                       # Vibration patterns
├── sounds.ts                        # Web Audio API beep sounds
└── mock-data.ts                     # Dev mode mock students
```

**Tasks**:
- [ ] Create all directories
- [ ] Create placeholder files with basic exports
- [ ] Set up TypeScript types file

### Step 1.3: Install Dependencies

```bash
npm install @zxing/library framer-motion zustand idb
```

**Dependencies**:
- `@zxing/library`: QR code detection
- `framer-motion`: Animations and gestures
- `zustand`: Lightweight state management
- `idb`: IndexedDB wrapper for offline storage

**Verification**:
- [ ] All packages installed
- [ ] No version conflicts
- [ ] TypeScript types available

---

## Phase 2: Core Camera & QR Detection

**Duration**: Day 2-3  
**Goal**: Get camera working with QR detection and visual feedback

### Step 2.1: Camera Viewport Component

**File**: `apps/web/src/components/scanner/camera/camera-viewport.tsx`

**Features**:
- MediaDevices API integration
- Camera stream rendering to canvas
- Camera permission flow (request → denied → granted states)
- Low-light detection + auto-torch
- Landscape/tablet mode support (60/40 split)
- Safe area insets for iOS

**Implementation Details**:
```typescript
interface CameraViewportProps {
  onQRDetected: (data: string, corners: Point[]) => void;
  isScanning: boolean;
  mode: 'single' | 'multi';
}
```

**Tasks**:
- [ ] Set up MediaDevices.getUserMedia()
- [ ] Handle camera permission states
- [ ] Render video stream to canvas
- [ ] Implement low-light detection
- [ ] Add torch toggle button
- [ ] Support landscape mode

### Step 2.2: QR Detection with ZXing

**File**: `apps/web/src/lib/scanner/qr-decoder.ts`

**Features**:
- ZXing BrowserQRCodeReader setup
- Continuous scanning loop (60fps)
- QR corner detection
- HMAC validation (client-side)
- Duplicate detection
- Multi-QR detection for sweep mode

**Implementation Details**:
```typescript
interface QRDecodeResult {
  data: string;
  corners: Point[];
  timestamp: number;
  isValid: boolean;
  studentId?: string;
}

async function decodeQR(
  imageData: ImageData,
  mode: 'single' | 'multi'
): Promise<QRDecodeResult[]>
```

**Tasks**:
- [ ] Initialize ZXing reader
- [ ] Implement scanning loop
- [ ] Extract QR corner positions
- [ ] Validate HMAC tags
- [ ] Check for duplicates
- [ ] Handle multi-QR detection

### Step 2.3: Visual Overlays

**File**: `apps/web/src/components/scanner/camera/camera-overlay.tsx`

**Features**:
- 4 corner dots that track QR position
- Dotted lines connecting corners
- Scan line animation (vertical sweep)
- Sweep mode: wide beam + multiple brackets
- Detection states: idle → detecting → success → error

**Animation Specs**:
- Corner dots: 8px circles, white fill, pulsing ring
- Scan line: 2px height, gold gradient, 2s loop
- Sweep beam: 40px height, semi-transparent gold
- Brackets: 20px corner brackets, 2px stroke

**Tasks**:
- [ ] Create corner dot component
- [ ] Implement dotted line connections
- [ ] Animate scan line (CSS or Web Animations API)
- [ ] Add sweep mode beam
- [ ] Handle multiple QR brackets

### Step 2.4: Dev Mode Camera Simulator

**File**: `apps/web/src/components/scanner/camera/camera-simulator.tsx`

**Features**:
- Static QR code image
- Simulated corner brackets
- "Tap to scan" overlay
- Student picker dropdown
- Auto-scan all students button
- Random error simulation

**Tasks**:
- [ ] Display static QR image
- [ ] Add tap-to-scan interaction
- [ ] Create student picker UI
- [ ] Implement auto-scan feature
- [ ] Add error simulation button

**Verification**:
- [ ] Camera opens successfully
- [ ] QR codes detected accurately
- [ ] Corner brackets track QR position
- [ ] Scan line animates smoothly
- [ ] Dev mode works without camera

---

## Phase 3: Dock Bar & Mode Toggle

**Duration**: Day 4  
**Goal**: Implement iOS-style bottom dock with mode toggle

### Step 3.1: Mode Toggle Component

**File**: `apps/web/src/components/scanner/dock/mode-toggle.tsx`

**Features**:
- iOS-style shrink/expand animation
- Single scan icon ↔ Multi scan icon
- Hold to expand (300ms threshold)
- Drag to switch modes
- Haptic feedback on mode change
- Spring physics for thumb movement
- Track icons fade in when expanded

**Animation Specs**:
```
Idle state: 60×60px circle
Expanded state: 200×60px rounded rectangle
Transition: 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)
Thumb travel: 0px → 140px
```

**Implementation Details**:
```typescript
interface ModeToggleProps {
  mode: 'single' | 'multi';
  onModeChange: (mode: 'single' | 'multi') => void;
  disabled?: boolean;
}
```

**Tasks**:
- [ ] Create outer wrapper with shrink/expand animation
- [ ] Implement thumb with drag gesture
- [ ] Add track icons (fade in/out)
- [ ] Implement haptic feedback
- [ ] Add mode dots indicator
- [ ] Handle pointer events (down, move, up, cancel)

### Step 3.2: Student List Button

**File**: `apps/web/src/components/scanner/dock/student-list-button.tsx`

**Features**:
- Icon + label
- Badge showing count (e.g., "27/30")
- Opens student list sheet
- Pulse animation when new student scanned
- Disabled state when no students

**Tasks**:
- [ ] Create button with icon
- [ ] Add count badge
- [ ] Implement pulse animation
- [ ] Handle click to open sheet

### Step 3.3: Done Button

**File**: `apps/web/src/components/scanner/dock/done-button.tsx`

**Features**:
- Large, prominent in center
- Gold gradient background
- Disabled until at least 1 scan
- Opens session summary sheet
- Ripple effect on tap

**Tasks**:
- [ ] Create button with gradient
- [ ] Add disabled state logic
- [ ] Implement ripple animation
- [ ] Handle click to complete session

### Step 3.4: Dock Container

**File**: `apps/web/src/components/scanner/dock/scanner-dock.tsx`

**Features**:
- Frosted glass background (backdrop-filter)
- Safe area insets for iOS
- Floating above camera viewport
- Smooth slide-up animation on mount
- Responsive layout (mobile/tablet)

**Styling**:
```css
backdrop-filter: blur(20px) saturate(180%);
background: rgba(255, 255, 255, 0.8);
box-shadow: 0 -2px 20px rgba(0, 0, 0, 0.1);
padding: env(safe-area-inset-bottom);
```

**Tasks**:
- [ ] Create dock container
- [ ] Add frosted glass effect
- [ ] Position mode toggle, student list, done button
- [ ] Implement slide-up animation
- [ ] Handle safe area insets

**Verification**:
- [ ] Mode toggle shrinks/expands smoothly
- [ ] Drag gesture works correctly
- [ ] Haptic feedback fires on mode change
- [ ] Student list button shows correct count
- [ ] Done button enables after first scan
- [ ] Dock appears with smooth animation

---

## Phase 4: Student List Sheet

**Duration**: Day 5  
**Goal**: Implement student list with all/present/absent tabs

### Step 4.1: Sheet Container

**File**: `apps/web/src/components/scanner/sheets/sheet-container.tsx`

**Features**:
- Drag handle with rubber-band physics
- Swipe down to dismiss (30% threshold)
- Spring animation
- Backdrop blur
- Multiple height states: peek (20%) → half (50%) → full (90%)

**Implementation Details**:
```typescript
interface SheetContainerProps {
  isOpen: boolean;
  onClose: () => void;
  initialHeight?: 'peek' | 'half' | 'full';
  children: React.ReactNode;
}
```

**Tasks**:
- [ ] Create sheet wrapper with Framer Motion
- [ ] Implement drag gesture
- [ ] Add rubber-band physics at edges
- [ ] Handle swipe-to-dismiss
- [ ] Add backdrop with blur

### Step 4.2: Student List Tabs

**File**: `apps/web/src/components/scanner/sheets/student-list-sheet.tsx`

**Features**:
- Three tabs: All | Present | Absent
- Tab indicator slides smoothly
- Student count badges on each tab
- Search/filter input at top
- Virtualized list for performance

**Tab Layout**:
```
┌─────────────────────────────────┐
│  Search students...        🔍   │
├─────────────────────────────────┤
│  All (30)  Present (27)  Absent (3)  │
│  ─────                           │
├─────────────────────────────────┤
│  [Student List]                 │
│                                 │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create tab navigation
- [ ] Implement sliding indicator
- [ ] Add search input
- [ ] Filter students by tab
- [ ] Virtualize list with @tanstack/react-virtual

### Step 4.3: Student Card Component

**File**: `apps/web/src/components/scanner/cards/student-card.tsx`

**Features**:
- Student name (Arabic primary, English secondary)
- Grade + section
- Status indicator (green dot = present, red = absent, gray = not scanned)
- Tap to toggle status
- Swipe actions: mark absent/present
- Animated state transitions

**Card Layout**:
```
┌─────────────────────────────────┐
│ ● أحمد سالم محمد                │
│   Ahmed Salem Mohamed           │
│   الصف الثالث ب                │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create card component
- [ ] Add status indicator
- [ ] Implement tap handler
- [ ] Add swipe gestures
- [ ] Animate status changes

### Step 4.4: Present → Absent Flow

**Workflow**:
1. User taps student in Present tab
2. Card animates to show "Absent" button
3. User taps "Absent" button
4. Sheet closes, QR scanner viewport appears
5. Viewport shows: "Please scan [Student X] or [Student Y] card"
6. Random selection algorithm chooses verification students
7. User scans verification card
8. Student marked absent with timestamp

**Random Selection Algorithm**:
```typescript
function selectVerificationStudents(
  allStudents: Student[],
  targetStudent: Student
): Student[] {
  // Filter criteria:
  // 1. Not the target student
  // 2. Good attendance (>90% this month)
  // 3. No recent absences (last 7 days)
  // 4. Currently marked present
  
  const eligible = allStudents.filter(s => 
    s.id !== targetStudent.id &&
    s.attendanceRate > 0.9 &&
    !s.recentAbsences &&
    s.status === 'present'
  );
  
  // Randomly select 1 or 2 students
  const count = Math.random() > 0.3 ? 2 : 1;
  return shuffle(eligible).slice(0, count);
}
```

**Tasks**:
- [ ] Implement card animation to "Absent" button
- [ ] Create verification student selector
- [ ] Show QR scanner with verification prompt
- [ ] Handle verification scan
- [ ] Update student status

### Step 4.5: Absent → Present Flow

**Workflow**:
1. User taps student in Absent tab
2. Card animates to show "Present" button
3. User taps "Present" button
4. Sheet closes, QR scanner viewport appears
5. Viewport shows: "Scan [Student Name]'s card to verify"
6. User scans student's card
7. Student marked present with timestamp

**Tasks**:
- [ ] Implement card animation to "Present" button
- [ ] Show QR scanner with student-specific prompt
- [ ] Handle student card scan
- [ ] Update student status
- [ ] Show success animation

**Verification**:
- [ ] Tabs switch smoothly
- [ ] Search filters correctly
- [ ] Student cards display properly
- [ ] Present → Absent flow works
- [ ] Absent → Present flow works
- [ ] Verification algorithm selects appropriate students
- [ ] Status updates persist

---

## Phase 5: URL Parameter System

**Duration**: Day 6  
**Goal**: Implement deep linking with all scanner modes

### Step 5.1: URL Parser

**File**: `apps/web/src/lib/scanner/url-params.ts`

**Supported Parameters**:

**Required**:
- `mode`: Scanner mode (see modes below)

**Optional (context-specific)**:
- `sessionId`: Unique scan session UUID
- `scheduleId`: Links to specific class period
- `classId`: The class being scanned
- `teacherId`: The teacher running session
- `exitId`: Specific exit log being resolved
- `routeId`: Bus route for bus_checkin
- `targetStudentId`: Pre-target student (transfer mode)
- `sweep`: Enable sweep mode (true/false)
- `timeout`: Auto-close after N seconds
- `returnUrl`: Navigation destination after complete
- `sound`: Enable/disable scan beep (true/false)
- `lang`: Language (ar/en, default ar)

**Implementation**:
```typescript
interface ScannerParams {
  mode: ScanMode;
  sessionId?: string;
  scheduleId?: string;
  classId?: string;
  teacherId?: string;
  exitId?: string;
  routeId?: string;
  targetStudentId?: string;
  sweep?: boolean;
  timeout?: number;
  returnUrl?: string;
  sound?: boolean;
  lang?: 'ar' | 'en';
}

function parseURLParams(searchParams: URLSearchParams): ScannerParams {
  // Parse and validate all parameters
  // Throw error if required params missing
  // Return typed object
}
```

**Tasks**:
- [ ] Create URL parser function
- [ ] Validate required parameters
- [ ] Type-safe parameter extraction
- [ ] Error handling for invalid URLs
- [ ] Generate sessionId if not provided

### Step 5.2: Scanner Modes

**Mode Definitions**:

1. **attendance**: Take attendance for a class period
   - Required: `classId`, `scheduleId`
   - Optional: `sweep`, `teacherId`
   - Example: `/scanner?mode=attendance&classId=3b&scheduleId=abc-123&sweep=true`

2. **exit**: Record student leaving classroom
   - Required: `teacherId`
   - Optional: `exitId`
   - Example: `/scanner?mode=exit&teacherId=t-789&sessionId=sess-101`

3. **return**: Record student returning from exit
   - Required: `exitId`
   - Optional: `teacherId`
   - Example: `/scanner?mode=return&exitId=exit-007&teacherId=t-789`

4. **trust_verify**: 2 students confirm cardless peer is present
   - Required: `targetStudentId`, `classId`
   - Example: `/scanner?mode=trust_verify&targetStudentId=s-999&classId=4a`

5. **transfer**: Transfer student between teachers
   - Required: `teacherId`
   - Optional: `targetStudentId`
   - Example: `/scanner?mode=transfer&teacherId=t-456&targetStudentId=s-123`

6. **bus_checkin**: Driver scans students boarding bus
   - Required: `routeId`
   - Example: `/scanner?mode=bus_checkin&routeId=route-1&sessionId=sess-303`

7. **emergency_locate**: Admin scans any card to locate instantly
   - Optional: `returnUrl`
   - Example: `/scanner?mode=emergency_locate&returnUrl=/student-affairs`

8. **card_issue**: Student Affairs issuing new card
   - Required: `targetStudentId`
   - Example: `/scanner?mode=card_issue&targetStudentId=s-456`

**Tasks**:
- [ ] Define mode configurations
- [ ] Create mode-specific validation
- [ ] Document required params per mode
- [ ] Create example URLs for testing

### Step 5.3: Session Initialization

**File**: `apps/web/src/lib/scanner/session-manager.ts`

**Features**:
- Generate sessionId if not provided
- Load class roster from classId
- Initialize expected student count
- Log session_start to audit log
- Restore previous session if interrupted

**Implementation**:
```typescript
interface SessionInit {
  params: ScannerParams;
  roster?: Student[];
  expectedCount: number;
  previousSession?: ScanSession;
}

async function initializeSession(
  params: ScannerParams
): Promise<SessionInit> {
  // Generate sessionId if needed
  // Load roster if classId provided
  // Check for interrupted session
  // Log session_start
  // Return initialization data
}
```

**Tasks**:
- [ ] Create session initialization function
- [ ] Generate UUID for sessionId
- [ ] Load class roster from API
- [ ] Check IndexedDB for interrupted sessions
- [ ] Log session_start event
- [ ] Handle resume flow

**Verification**:
- [ ] URL params parse correctly
- [ ] All modes validate properly
- [ ] Invalid URLs show error
- [ ] Sessions initialize with correct data
- [ ] Interrupted sessions can resume

---

## Phase 6: Scan Result Sheets

**Duration**: Day 7-8  
**Goal**: Implement mode-specific result sheets

### Step 6.1: Attendance Mode Sheet

**File**: `apps/web/src/components/scanner/cards/attendance-rings.tsx`

**Features**:
- 3 circular progress rings (like face analysis dials)
- Ring 1: Attendance rate this month (green)
- Ring 2: Absence count (red/orange)
- Ring 3: Late arrivals (blue)
- Last 7 days mini attendance strip
- Action buttons: Present | Absent | Late | No Card

**Layout**:
```
┌─────────────────────────────────┐
│  أحمد سالم محمد                 │
│  Ahmed Salem Mohamed            │
│  الصف الثالث ب                 │
├─────────────────────────────────┤
│   ⭕ 92%    ⭕ 3     ⭕ 1       │
│   الحضور    غياب     تأخر      │
├─────────────────────────────────┤
│  Last 7 days: ■■■■■□□           │
├─────────────────────────────────┤
│  [✓ حاضر]  [✗ غائب]  [⏰ متأخر] │
│  [🚫 بدون بطاقة]                │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create circular progress ring component
- [ ] Fetch student attendance data
- [ ] Render 3 rings with labels
- [ ] Add last 7 days strip
- [ ] Create action buttons
- [ ] Handle button clicks

### Step 6.2: Exit Mode Sheet

**File**: `apps/web/src/components/scanner/cards/exit-destination-grid.tsx`

**Features**:
- Current status card (if already out)
- 4 destination tiles in 2×2 grid
- Tiles: 🚻 Bathroom | 🏫 Office | 🏥 Health | 👩‍🏫 Teacher
- Selected tile glows gold
- Teacher input field (conditional)
- "Record Exit" button (full width, gold)

**Layout**:
```
┌─────────────────────────────────┐
│  أحمد سالم محمد                 │
│  ⚠️ خرج للحمام منذ ٤ دقائق      │
├─────────────────────────────────┤
│  Where is the student going?    │
│  ┌──────────┬──────────┐        │
│  │ 🚻 حمام  │ 🏫 إدارة │        │
│  ├──────────┼──────────┤        │
│  │ 🏥 صحة   │ 👩‍🏫 معلم │        │
│  └──────────┴──────────┘        │
│  [Teacher name input]           │
│  [⇦ تسجيل الخروج]               │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create destination tile component
- [ ] Implement 2×2 grid layout
- [ ] Add selection state with glow
- [ ] Show teacher input conditionally
- [ ] Create record exit button
- [ ] Handle exit submission

### Step 6.3: Return Mode Sheet

**File**: `apps/web/src/components/scanner/cards/return-summary-card.tsx`

**Features**:
- Student name + photo
- Where they were
- Duration badge (color-coded)
- Overdue warning banner (if >10min)
- Teacher who released
- "Arrived Safely" button (green, full width)
- "Request Explanation" ghost button

**Duration Color Coding**:
- Green: <5 minutes
- Orange: 5-10 minutes
- Red: >10 minutes

**Layout**:
```
┌─────────────────────────────────┐
│  أحمد سالم محمد                 │
│  كان في: 🚻 الحمام              │
│  ⏱ ٨ دقائق [orange badge]      │
│  ⚠️ تجاوز الوقت المسموح         │
│  Released by: أستاذ محمد         │
├─────────────────────────────────┤
│  [✓ وصل بسلام]                  │
│  [طلب توضيح من الطالب]          │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create return summary card
- [ ] Calculate duration
- [ ] Color-code duration badge
- [ ] Show overdue warning
- [ ] Display releasing teacher
- [ ] Handle arrival confirmation

### Step 6.4: Trust Verify Mode Sheet

**File**: `apps/web/src/components/scanner/cards/trust-verify-card.tsx`

**Features**:
- Target student info prominently
- "Needs confirmation from 2 other students"
- Two witness slots (empty circles)
- "Scan Witness 1 Card" prompt
- Circles fill with green ✓ + name on scan
- Auto-dismiss when both confirmed
- Option for 1 witness (school setting)

**Layout**:
```
┌─────────────────────────────────┐
│  أحمد سالم محمد                 │
│  بدون بطاقة - يحتاج تأكيد       │
├─────────────────────────────────┤
│  Witness 1:                     │
│  ⭕ مسح بطاقة الشاهد ١           │
│                                 │
│  Witness 2:                     │
│  ⭕ مسح بطاقة الشاهد ٢           │
├─────────────────────────────────┤
│  Scan witness cards to confirm  │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create witness slot component
- [ ] Show empty circles initially
- [ ] Update on witness scan
- [ ] Fill with green ✓ + name
- [ ] Auto-dismiss when complete
- [ ] Support 1-witness mode

### Step 6.5: Other Mode Sheets

**Transfer Mode**:
- FROM: current teacher (avatar + name + class)
- TO: search field for destination teacher
- Reason text input (optional)
- "Send Transfer Request" button
- Notification preview

**Bus Checkin Mode**:
- Route name + bus icon
- Student name + stop assignment
- "Boarded Bus ✓" confirmation
- Running count: "8 students boarded out of 12"
- Guardian notification preview

**Emergency Locate Mode**:
- LARGE student name (30px)
- CURRENT LOCATION in big text
- Teacher name + since when
- If outside: location + duration + warning
- If absent: "Absent Today" in red
- "Notify Teacher" button
- Response time: "Response: 1.8 seconds"

**Card Issue Mode**:
- Student name + photo
- Card type tabs: Standard | Medical
- Current card status
- Reason dropdown: Lost | Damaged | Renewal | First Time
- "Issue Card" button
- Logs to student_affairs audit

**Tasks**:
- [ ] Implement transfer sheet
- [ ] Implement bus checkin sheet
- [ ] Implement emergency locate sheet
- [ ] Implement card issue sheet

**Verification**:
- [ ] All mode sheets display correctly
- [ ] Animations are smooth
- [ ] Data loads properly
- [ ] Actions submit correctly
- [ ] Sheets dismiss appropriately

---

## Phase 7: Animations & Micro-interactions

**Duration**: Day 9  
**Goal**: Polish all interactions with smooth animations

### Step 7.1: Scan Success Sequence

**File**: `apps/web/src/lib/scanner/animations.ts`

**Timeline (150ms total)**:
```
t=0ms   → Corner brackets snap to QR position
t=30ms  → Green beam sweeps across QR area
t=60ms  → Brackets flash green, expand, then fade out
t=80ms  → Haptic feedback: navigator.vibrate([10, 5, 10])
t=90ms  → Beep sound: 880Hz, 80ms (Web Audio API)
t=100ms → Student chip floats upward (sweep mode only)
t=120ms → Bottom sheet begins spring animation upward
t=150ms → Sheet is visible, student data populates with fade
```

**Implementation**:
```typescript
async function playScanSuccessSequence(
  qrPosition: Point[],
  studentName: string,
  isSweepMode: boolean
): Promise<void> {
  // Orchestrate all animations in sequence
  await snapBrackets(qrPosition);
  await delay(30);
  await sweepBeam(qrPosition);
  await delay(30);
  await flashBrackets('green');
  await delay(20);
  triggerHaptic([10, 5, 10]);
  await delay(10);
  playBeep(880, 80);
  
  if (isSweepMode) {
    await delay(10);
    floatStudentChip(studentName, qrPosition);
  }
  
  await delay(20);
  openBottomSheet();
}
```

**Tasks**:
- [ ] Create animation orchestrator
- [ ] Implement bracket snap
- [ ] Create beam sweep effect
- [ ] Add bracket flash
- [ ] Integrate haptic feedback
- [ ] Create beep sound generator
- [ ] Implement floating chip animation
- [ ] Coordinate sheet opening

### Step 7.2: Scan Error Sequence

**File**: `apps/web/src/components/scanner/overlays/scan-error-overlay.tsx`

**Timeline**:
```
t=0ms    → Brackets flash red (pulse 1)
t=100ms  → Brackets flash red (pulse 2)
t=0ms    → Low buzz: navigator.vibrate([50])
t=100ms  → Error capsule appears with message
t=2500ms → Error capsule fades out
```

**Error Messages**:
- "طالب غير معروف" (Unknown student)
- "تم مسحه مسبقاً" (Already scanned)
- "بطاقة منتهية الصلاحية" (Expired card)
- "رمز QR غير صحيح" (Invalid QR)

**Tasks**:
- [ ] Create error flash animation
- [ ] Implement error capsule
- [ ] Add error messages (Arabic)
- [ ] Trigger error haptic
- [ ] Auto-dismiss after 2.5s

### Step 7.3: Already-Scanned Detection

**Features**:
- Yellow capsule appears
- Message: "✓ تم تسجيله — ٩:١٢ ص"
- Light yellow background
- No error sound
- No bottom sheet opens
- Capsule visible for 1.5s

**Tasks**:
- [ ] Create yellow capsule variant
- [ ] Show scan time
- [ ] No haptic/sound
- [ ] Auto-dismiss after 1.5s

### Step 7.4: Sheet Interactions

**Drag Handle**:
- Rubber-band physics at edges
- Smooth spring animation
- Visual feedback on drag

**Action Buttons**:
- Press scale: `transform: scale(0.96)`
- Ripple effect from tap point
- Color transition on press

**Sheet Dismiss**:
- Swipe down past 30% height
- Spring away animation
- Backdrop fade out

**Implementation**:
```typescript
// Framer Motion drag constraints
<motion.div
  drag="y"
  dragConstraints={{ top: 0, bottom: 0 }}
  dragElastic={{ top: 0, bottom: 0.2 }}
  onDragEnd={(e, info) => {
    if (info.offset.y > sheetHeight * 0.3) {
      closeSheet();
    }
  }}
>
```

**Tasks**:
- [ ] Implement drag handle
- [ ] Add rubber-band physics
- [ ] Create button press animations
- [ ] Add ripple effect
- [ ] Handle swipe-to-dismiss

### Step 7.5: Sweep Mode Animations

**Floating Student Chips**:
- Green chip with student name
- Appears at QR scan position
- Drifts upward 100px
- Fades out over 2 seconds
- Multiple chips stack left-to-right

**Progress Counter**:
- Updates live: "١٢ / ٣٠"
- Smooth number transitions
- Pulse animation on increment

**Implementation**:
```typescript
function FloatingChip({ name, position }: ChipProps) {
  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        y: position.y, 
        x: position.x 
      }}
      animate={{ 
        opacity: [0, 1, 1, 0], 
        y: position.y - 100 
      }}
      transition={{ 
        duration: 2, 
        ease: 'easeOut' 
      }}
      className="floating-chip"
    >
      ✓ {name}
    </motion.div>
  );
}
```

**Tasks**:
- [ ] Create floating chip component
- [ ] Implement drift animation
- [ ] Stack chips horizontally
- [ ] Update progress counter
- [ ] Add pulse on increment

**Verification**:
- [ ] Success sequence plays smoothly
- [ ] Error animations work correctly
- [ ] Already-scanned shows yellow capsule
- [ ] Sheet drag feels natural
- [ ] Sweep mode chips float properly
- [ ] All animations run at 60fps

---

## Phase 8: Session Management

**Duration**: Day 10  
**Goal**: Implement session state and persistence

### Step 8.1: Session Store (Zustand)

**File**: `apps/web/src/lib/store/scanner-session-store.ts`

**State Interface**:
```typescript
interface ScanSession {
  sessionId: string;
  scheduleId?: string;
  classId?: string;
  teacherId: string;
  mode: ScanMode;
  startedAt: Date;
  scannedStudents: ScannedStudent[];
  totalExpected: number;
  sessionComplete: boolean;
  endedAt?: Date;
}

interface ScannedStudent {
  studentId: string;
  scanTime: Date;
  status: 'present' | 'absent' | 'late' | 'no_card';
  scanMethod: 'qr' | 'nfc' | 'manual' | 'trust_verified';
  resultAction?: string;
}

interface ScannerSessionStore {
  session: ScanSession | null;
  initSession: (params: ScannerParams) => Promise<void>;
  addScan: (student: ScannedStudent) => void;
  updateScanStatus: (studentId: string, status: string) => void;
  completeSession: () => Promise<void>;
  resumeSession: (sessionId: string) => Promise<void>;
  clearSession: () => void;
}
```

**Tasks**:
- [ ] Create Zustand store
- [ ] Implement session initialization
- [ ] Add scan recording
- [ ] Update scan status
- [ ] Complete session flow
- [ ] Resume interrupted session
- [ ] Clear session data

### Step 8.2: Session Header Chip

**File**: `apps/web/src/components/scanner/session-header-chip.tsx`

**Features**:
- Dynamically updates every scan
- Shows mode-specific info
- Positioned at top of screen
- Frosted glass background

**Display Examples**:
- Attendance: "الثالث ب · الحصة الثانية · ٢٧/٣٠"
- Exit: "٣ خارجون الآن"
- Sweep: "مسح سريع: ١٢ / ٣٠ ✓"
- Bus: "الخط الأول · ٨ طلاب صعدوا"

**Tasks**:
- [ ] Create header chip component
- [ ] Format text per mode
- [ ] Update on scan events
- [ ] Add frosted glass styling

### Step 8.3: Session Persistence

**File**: `apps/web/src/lib/scanner/session-persistence.ts`

**Features**:
- Write to IndexedDB on every scan
- Resume interrupted sessions
- "Resume session" prompt on re-open
- Session recovery after browser crash

**IndexedDB Schema**:
```typescript
interface SessionRecord {
  sessionId: string;
  params: ScannerParams;
  scans: ScannedStudent[];
  startedAt: number;
  lastUpdated: number;
  completed: boolean;
}
```

**Implementation**:
```typescript
async function saveSession(session: ScanSession): Promise<void> {
  const db = await openDB('dabt-scanner', 1);
  await db.put('sessions', {
    sessionId: session.sessionId,
    params: extractParams(session),
    scans: session.scannedStudents,
    startedAt: session.startedAt.getTime(),
    lastUpdated: Date.now(),
    completed: session.sessionComplete
  });
}

async function checkForInterruptedSession(): Promise<SessionRecord | null> {
  const db = await openDB('dabt-scanner', 1);
  const sessions = await db.getAll('sessions');
  return sessions.find(s => !s.completed && 
    Date.now() - s.lastUpdated < 3600000 // 1 hour
  ) || null;
}
```

**Tasks**:
- [ ] Set up IndexedDB schema
- [ ] Implement save on scan
- [ ] Check for interrupted sessions
- [ ] Show resume prompt
- [ ] Handle session recovery

### Step 8.4: Session Complete Flow

**File**: `apps/web/src/components/scanner/sheets/session-summary-sheet.tsx`

**Features**:
- Summary sheet slides up (full height)
- Breakdown: 27 present · 2 absent · 1 late
- Absent students list (tappable to change)
- "Send Absence Notifications" button
- "Save & Close" → navigate to returnUrl
- "Scan Again" → restart session

**Layout**:
```
┌─────────────────────────────────┐
│  ✓ تم الانتهاء                  │
│  الحصة الثانية · الثالث ب       │
├─────────────────────────────────┤
│  ٢٧ حاضر · ٢ غائب · ١ متأخر     │
├─────────────────────────────────┤
│  Absent Students:               │
│  • أحمد سالم محمد [tap to edit] │
│  • فاطمة علي أحمد [tap to edit] │
├─────────────────────────────────┤
│  [📱 إرسال إشعارات الغياب (2)]  │
│  [💾 حفظ وإغلاق]                │
│  [🔄 مسح مرة أخرى]              │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create summary sheet
- [ ] Calculate statistics
- [ ] List absent students
- [ ] Make students tappable
- [ ] Implement notification button
- [ ] Handle save & close
- [ ] Handle scan again

**Verification**:
- [ ] Session initializes correctly
- [ ] Scans persist to IndexedDB
- [ ] Header chip updates live
- [ ] Interrupted sessions resume
- [ ] Summary shows correct stats
- [ ] Navigation works after complete

---

## Phase 9: Edge Cases & States

**Duration**: Day 11  
**Goal**: Handle all error states and edge cases

### Step 9.1: Camera Permission States

**File**: `apps/web/src/components/scanner/camera/camera-permissions.tsx`

**States**:

1. **REQUESTING**:
   - Full screen animation
   - Camera icon with pulse
   - Text: "جاري طلب إذن الكاميرا..."
   - Loading spinner

2. **DENIED**:
   - Illustration (camera with X)
   - Text: "يحتاج راصِد إذن الكاميرا"
   - "Open Settings" button
   - "Use Manual Input" fallback button

3. **LOADING**:
   - Skeleton loader
   - Gray rectangle with shimmer effect
   - Text: "جاري تحميل الكاميرا..."

4. **READY**:
   - Camera view fades in smoothly
   - Scan line starts animating

5. **ERROR**:
   - Error illustration
   - Text: "تعذّر فتح الكاميرا"
   - Error details (if available)
   - "Retry" button

**Tasks**:
- [ ] Create permission request UI
- [ ] Handle denied state
- [ ] Add loading skeleton
- [ ] Implement error state
- [ ] Add manual input fallback

### Step 9.2: Network States

**File**: `apps/web/src/components/scanner/overlays/network-status.tsx`

**States**:

1. **ONLINE**:
   - Normal operation
   - No banner

2. **OFFLINE**:
   - Gold banner at top
   - Text: "وضع عدم الاتصال — يُحفظ محلياً"
   - Scans still work via Turso embedded replica
   - Sync icon with pending count: "٣ في الانتظار"

3. **RECONNECT**:
   - Brief green flash
   - Text: "متصل — جارٍ المزامنة ✓"
   - Auto-dismiss after 2s

**Tasks**:
- [ ] Detect online/offline status
- [ ] Show offline banner
- [ ] Display pending sync count
- [ ] Show reconnect notification
- [ ] Handle offline queue

### Step 9.3: Unknown QR States

**Scenarios**:

1. **Valid RASID format but student not found**:
   - Red capsule
   - Text: "بطاقة غير معروفة — رقم RASID-STU-9999"
   - "Report Incorrect Card" button

2. **Non-RASID QR code**:
   - Gray capsule
   - Text: "رمز QR غير مدعوم"
   - Ignore and keep scanning

3. **Expired card**:
   - Orange capsule
   - Text: "بطاقة منتهية الصلاحية"
   - "Issue New Card" button

4. **Invalid HMAC**:
   - Red capsule
   - Text: "بطاقة مزورة — HMAC غير صحيح"
   - Security alert logged

**Tasks**:
- [ ] Detect QR format
- [ ] Validate HMAC
- [ ] Check expiry
- [ ] Show appropriate error
- [ ] Log security events

### Step 9.4: Low Light Mode

**File**: `apps/web/src/lib/scanner/low-light-detection.ts`

**Features**:
- Auto-detect low light via ImageCapture API
- Auto-enable torch with prompt
- Torch button shows active state
- Manual torch toggle available

**Implementation**:
```typescript
async function detectLowLight(
  videoTrack: MediaStreamTrack
): Promise<boolean> {
  const imageCapture = new ImageCapture(videoTrack);
  const frame = await imageCapture.grabFrame();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  
  canvas.width = frame.width;
  canvas.height = frame.height;
  ctx.drawImage(frame, 0, 0);
  
  const imageData = ctx.getImageData(0, 0, frame.width, frame.height);
  const luminance = calculateAverageLuminance(imageData);
  
  return luminance < 50; // Threshold for low light
}
```

**Tasks**:
- [ ] Implement luminance detection
- [ ] Auto-enable torch
- [ ] Show torch prompt
- [ ] Add manual toggle button
- [ ] Handle torch errors

### Step 9.5: Tablet/Landscape Mode

**File**: `apps/web/src/components/scanner/layouts/landscape-layout.tsx`

**Features**:
- Camera: left 60% of screen
- Right panel: live student list (40%)
- No bottom sheet (results in right panel)
- Dock bar remains at bottom
- Perfect for mount mode (scanner on stand)

**Layout**:
```
┌──────────────────┬──────────┐
│                  │ Students │
│   Camera View    │  List    │
│                  │          │
│                  │ • Ahmed  │
│                  │ • Fatima │
│                  │ • Salem  │
│                  │          │
└──────────────────┴──────────┘
│      Dock Bar                │
└──────────────────────────────┘
```

**Tasks**:
- [ ] Detect landscape orientation
- [ ] Create split layout
- [ ] Show live student list
- [ ] Display results in right panel
- [ ] Keep dock at bottom

**Verification**:
- [ ] All permission states work
- [ ] Offline mode functions correctly
- [ ] Unknown QRs handled properly
- [ ] Low light detection works
- [ ] Landscape mode displays correctly
- [ ] All error messages in Arabic

---

## Phase 10: Testing & Polish

**Duration**: Day 12-13  
**Goal**: Test all modes, fix bugs, optimize performance

### Step 10.1: Mode Testing

**Test Matrix**:

| Mode | URL Params | Expected Behavior | Status |
|------|-----------|-------------------|--------|
| attendance | classId, scheduleId | Shows roster, records attendance | ⬜ |
| exit | teacherId | Shows destinations, records exit | ⬜ |
| return | exitId | Shows duration, confirms return | ⬜ |
| trust_verify | targetStudentId, classId | 2-witness verification | ⬜ |
| transfer | teacherId | Teacher search, transfer request | ⬜ |
| bus_checkin | routeId | Route info, boarding confirmation | ⬜ |
| emergency_locate | - | Instant location display | ⬜ |
| card_issue | targetStudentId | Card type, reason, issuance | ⬜ |

**Test Cases**:
- [ ] Each mode initializes correctly
- [ ] URL params validate properly
- [ ] Session logging works
- [ ] Offline sync functions
- [ ] Duplicate detection works
- [ ] Mode-specific sheets display
- [ ] Actions submit correctly

### Step 10.2: Animation Performance

**Performance Targets**:
- Camera: 60fps
- QR decode: <50ms per card
- Sheet animation: 60fps
- Scan success sequence: 150ms total
- Bundle size: <100KB (scanner chunk)

**Optimization Tasks**:
- [ ] Profile with React DevTools
- [ ] Check for unnecessary re-renders
- [ ] Optimize heavy computations
- [ ] Use `memo` for expensive components
- [ ] Implement virtualization for long lists
- [ ] Lazy load mode-specific components
- [ ] Code-split by route

**Tools**:
- Chrome DevTools Performance tab
- React DevTools Profiler
- Lighthouse performance audit
- Bundle analyzer

**Tasks**:
- [ ] Profile all animations
- [ ] Ensure 60fps throughout
- [ ] Optimize re-renders
- [ ] Test on low-end devices
- [ ] Measure bundle size
- [ ] Implement code splitting

### Step 10.3: Accessibility

**WCAG AA Requirements**:

1. **Keyboard Navigation**:
   - [ ] All interactive elements focusable
   - [ ] Tab order logical
   - [ ] Focus visible
   - [ ] Escape closes sheets
   - [ ] Enter/Space activates buttons

2. **Screen Reader Support**:
   - [ ] All images have alt text
   - [ ] Buttons have aria-labels
   - [ ] Sheets have role="dialog"
   - [ ] Status messages use aria-live
   - [ ] Form inputs have labels

3. **Color Contrast**:
   - [ ] Text meets 4.5:1 ratio
   - [ ] Interactive elements meet 3:1 ratio
   - [ ] Error states clearly visible
   - [ ] Success states clearly visible

4. **Focus Management**:
   - [ ] Focus trapped in sheets
   - [ ] Focus returns after sheet close
   - [ ] Skip links available
   - [ ] Focus indicators visible

**Testing Tools**:
- axe DevTools
- NVDA screen reader
- Keyboard-only navigation
- Color contrast analyzer

**Tasks**:
- [ ] Add ARIA attributes
- [ ] Test keyboard navigation
- [ ] Test with screen reader
- [ ] Verify color contrast
- [ ] Fix focus management

### Step 10.4: RTL Support

**RTL Requirements**:
- [ ] All text displays correctly in Arabic
- [ ] Layout mirrors for RTL
- [ ] Icons flip appropriately
- [ ] Animations work in RTL
- [ ] Gestures work in RTL (swipe directions)

**CSS Logical Properties**:
```css
/* Use logical properties */
padding-inline-start: 1rem;  /* Not padding-left */
margin-inline-end: 0.5rem;   /* Not margin-right */
text-align: start;           /* Not text-align: left */
```

**Testing**:
- [ ] Test all UI in Arabic
- [ ] Verify layout mirroring
- [ ] Check icon directions
- [ ] Test animations
- [ ] Verify gesture directions

### Step 10.5: Dev Mode Polish

**File**: `apps/web/src/components/scanner/dev/dev-panel.tsx`

**Features**:
- Collapsible dev panel
- "DEV MODE" pill at top (red, semi-transparent)
- Student picker dropdown
- Auto-scan all button
- Random error button
- URL params display
- Console logging toggle

**Layout**:
```
┌─────────────────────────────────┐
│  [DEV MODE] 🔴                  │
├─────────────────────────────────┤
│  Camera View                    │
│                                 │
└─────────────────────────────────┘
│  ▼ Dev Panel                    │
│  Student: [Ahmed ▼]             │
│  [Scan Selected]                │
│  [Auto-scan All]                │
│  [Random Error]                 │
│  URL: mode=attendance&class=3b  │
│  [Toggle Console Logs]          │
└─────────────────────────────────┘
```

**Tasks**:
- [ ] Create collapsible panel
- [ ] Add dev mode indicator
- [ ] Implement student picker
- [ ] Add auto-scan feature
- [ ] Add error simulation
- [ ] Display parsed URL params
- [ ] Add console logging toggle

**Verification**:
- [ ] All modes tested and working
- [ ] Animations run at 60fps
- [ ] Accessibility requirements met
- [ ] RTL layout works correctly
- [ ] Dev mode aids development
- [ ] No console errors
- [ ] Performance targets met

---

## Phase 11: Integration & Deployment

**Duration**: Day 14  
**Goal**: Connect to backend APIs and deploy

### Step 11.1: API Integration

**Endpoints to Integrate**:

1. **Turso Edge DB** (per-school database):
   ```typescript
   // Write scans to edge DB
   POST /api/v1/attendance/bulk
   Body: { scans: ScannedStudent[] }
   
   // Check for duplicates
   GET /api/v1/attendance/check-duplicate
   Query: studentId, scheduleId, date
   ```

2. **Supabase** (central database):
   ```typescript
   // Load class roster
   GET /api/v1/classes/:classId/roster
   
   // Get student attendance history
   GET /api/v1/students/:studentId/attendance
   Query: startDate, endDate
   
   // Get exit logs
   GET /api/v1/exits/:exitId
   ```

3. **Firebase RTDB** (real-time updates):
   ```typescript
   // Write exit event
   PUT /schools/{schoolId}/exits/{exitId}
   
   // Subscribe to live updates
   ON /schools/{schoolId}/exits
   ```

**Offline Queue**:
```typescript
interface OfflineQueueItem {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH';
  body: unknown;
  timestamp: number;
  retries: number;
}

async function processOfflineQueue(): Promise<void> {
  const db = await openDB('dabt-scanner', 1);
  const queue = await db.getAll('offline-queue');
  
  for (const item of queue) {
    try {
      await fetch(item.endpoint, {
        method: item.method,
        body: JSON.stringify(item.body),
        headers: { 'Content-Type': 'application/json' }
      });
      
      await db.delete('offline-queue', item.id);
    } catch (error) {
      if (item.retries < 3) {
        await db.put('offline-queue', {
          ...item,
          retries: item.retries + 1
        });
      }
    }
  }
}
```

**Tasks**:
- [ ] Implement API client functions
- [ ] Add authentication headers
- [ ] Handle API errors
- [ ] Implement offline queue
- [ ] Add retry logic
- [ ] Test offline sync

### Step 11.2: Notification Integration

**WhatsApp Cloud API**:
```typescript
async function sendAbsenceNotification(
  student: Student,
  parent: Parent
): Promise<void> {
  await fetch('https://graph.facebook.com/v18.0/messages', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${WHATSAPP_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: parent.phoneNumber,
      type: 'template',
      template: {
        name: 'absence_notification_ar',
        language: { code: 'ar' },
        components: [{
          type: 'body',
          parameters: [
            { type: 'text', text: student.fullNameAr },
            { type: 'text', text: formatDate(new Date()) }
          ]
        }]
      }
    })
  });
}
```

**Alert Escalation**:
```typescript
async function escalateAlert(
  alert: Alert,
  principal: User
): Promise<void> {
  // Write to Firebase RTDB for real-time delivery
  await firebase.database()
    .ref(`schools/${alert.schoolId}/alerts/${alert.id}`)
    .set({
      type: alert.type,
      severity: alert.severity,
      studentId: alert.studentId,
      message: alert.message,
      createdAt: Date.now(),
      acknowledged: false
    });
  
  // Also send WhatsApp notification
  await sendWhatsAppAlert(principal, alert);
}
```

**Tasks**:
- [ ] Integrate WhatsApp API
- [ ] Create notification templates
- [ ] Implement alert escalation
- [ ] Test notification delivery
- [ ] Handle notification errors

### Step 11.3: Production Build

**Optimization Checklist**:
- [ ] Enable production mode
- [ ] Minify JavaScript
- [ ] Optimize images (WebP)
- [ ] Enable compression (Brotli)
- [ ] Configure caching headers
- [ ] Remove console.logs
- [ ] Enable source maps (for debugging)

**PWA Configuration**:
```typescript
// next.config.ts
import withPWA from 'next-pwa';

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'supabase-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        }
      }
    },
    {
      urlPattern: /^https:\/\/.*\.turso\.io\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'turso-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 // 1 hour
        }
      }
    }
  ]
});
```

**Service Worker**:
- [ ] Configure workbox
- [ ] Set up caching strategies
- [ ] Implement background sync
- [ ] Test offline functionality

**Tasks**:
- [ ] Configure production build
- [ ] Set up PWA
- [ ] Configure service worker
- [ ] Test offline mode
- [ ] Optimize bundle size

### Step 11.4: Deployment

**Vercel Configuration**:
```json
{
  "builds": [
    {
      "src": "apps/web/package.json",
      "use": "@vercel/next",
      "config": {
        "runtime": "edge",
        "regions": ["bom1", "iad1"]
      }
    }
  ],
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key",
    "NEXT_PUBLIC_FIREBASE_CONFIG": "@firebase-config"
  }
}
```

**Deployment Steps**:
1. Push to GitHub
2. Vercel auto-deploys from main branch
3. Preview deployment for testing
4. Promote to production

**Post-Deployment**:
- [ ] Test all modes in production
- [ ] Verify API connections
- [ ] Check offline functionality
- [ ] Monitor error logs
- [ ] Test on real devices
- [ ] Gather user feedback

**Monitoring**:
- [ ] Set up Vercel Analytics
- [ ] Configure error tracking
- [ ] Monitor API response times
- [ ] Track user sessions
- [ ] Set up alerts for errors

**Verification**:
- [ ] All APIs connected
- [ ] Notifications working
- [ ] Offline sync functional
- [ ] Production build optimized
- [ ] Deployed successfully
- [ ] Monitoring active

---

## Technical Decisions

### State Management

**Zustand** for session state:
- Lightweight (1KB)
- No boilerplate
- TypeScript-first
- React hooks integration
- Middleware support

**URL params** as source of truth:
- Deep linking support
- Shareable URLs
- Browser back/forward works
- Easy debugging

**IndexedDB** for offline persistence:
- Large storage capacity
- Async API
- Structured data
- Transaction support

### Animation Library

**Framer Motion**:
- Spring physics
- Gesture support
- Layout animations
- Variants system
- TypeScript support

**CSS transitions** for simple states:
- Better performance
- No JS overhead
- Hardware accelerated

**Web Animations API** for scan line:
- Native performance
- Precise timing
- No library needed

### QR Detection

**ZXing.js**:
- Multi-scan capability
- Angle-invariant
- Corner detection
- Active maintenance
- TypeScript types

**Canvas API** for Orbit decoding:
- Direct pixel access
- Fast processing
- No external dependencies

**Web Workers** (if needed):
- Offload heavy computation
- Keep UI responsive
- Parallel processing

### Styling

**Tailwind CSS**:
- Utility-first
- Consistent design
- Small bundle size
- JIT compiler

**CSS Modules** for scanner-specific:
- Scoped styles
- No naming conflicts
- Better organization

**Backdrop-filter** for frosted glass:
- Native blur effect
- Hardware accelerated
- iOS-style aesthetic

---

## Performance Targets

### Camera & Scanning
- Camera initialization: <500ms
- QR decode: <50ms per card
- Multi-scan: 5-10 cards simultaneously
- Frame rate: 60fps

### Animations
- Sheet open/close: 60fps
- Mode toggle: 60fps
- Scan success sequence: 150ms total
- Floating chips: 60fps

### Bundle Size
- Scanner chunk: <100KB gzipped
- Initial load: <200KB gzipped
- Total JS: <500KB gzipped

### API Response
- Turso edge DB: <100ms
- Supabase queries: <200ms
- Firebase RTDB: <50ms (real-time)

---

## Risk Mitigation

### Camera Access Issues

**Risks**:
- Permission denied
- Camera not available
- Multiple apps using camera
- Browser compatibility

**Mitigation**:
- Clear permission instructions
- Fallback to manual input
- Test on multiple browsers
- Show helpful error messages

### QR Detection Accuracy

**Risks**:
- Poor lighting conditions
- Damaged cards
- Angle too extreme
- Multiple QRs overlapping

**Mitigation**:
- Auto-enable torch in low light
- Adjust ZXing sensitivity
- Show clear scan guidance
- Implement retry logic

### Animation Performance

**Risks**:
- Janky animations on low-end devices
- Battery drain
- Memory leaks

**Mitigation**:
- Use `will-change` sparingly
- Optimize re-renders with `memo`
- Profile with DevTools
- Test on low-end devices

### Offline Sync Conflicts

**Risks**:
- Duplicate scans
- Conflicting updates
- Data loss

**Mitigation**:
- Implement conflict resolution
- Show sync status clearly
- Allow manual retry
- Log all operations

---

## Success Metrics

### User Experience
- [ ] Camera opens in <500ms
- [ ] QR detected in <100ms
- [ ] Scan success sequence feels instant
- [ ] Mode toggle feels natural
- [ ] Sheets respond smoothly to gestures

### Functionality
- [ ] All 8 modes work correctly
- [ ] Offline mode functions properly
- [ ] Session resume works
- [ ] Notifications deliver successfully
- [ ] Data syncs reliably

### Performance
- [ ] 60fps animations throughout
- [ ] <100KB scanner bundle
- [ ] <200ms API responses
- [ ] Works on 3-year-old devices

### Accessibility
- [ ] WCAG AA compliant
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] RTL layout correct

---

## Next Steps

1. **Review this plan** with team
2. **Set up development environment**
3. **Begin Phase 1**: Cleanup & Foundation
4. **Daily standups** to track progress
5. **Weekly demos** to stakeholders
6. **Iterate based on feedback**

---

## Resources

### Documentation
- [ZXing.js Docs](https://github.com/zxing-js/library)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

### Design References
- iOS Camera App (scan line, brackets)
- Face ID Animation (tracking dots)
- Apple Health (circular progress rings)
- iOS Control Center (frosted glass)

### Testing Tools
- Chrome DevTools
- React DevTools
- axe DevTools
- Lighthouse
- BrowserStack (device testing)

---

## Appendix: Example URLs

### Attendance Mode
```
/scanner?mode=attendance&classId=3b&scheduleId=abc-123&sweep=true&sessionId=sess-456&returnUrl=/dashboard
```

### Exit Mode
```
/scanner?mode=exit&teacherId=t-789&sessionId=sess-101&exitId=exit-001
```

### Trust Verify Mode
```
/scanner?mode=trust_verify&targetStudentId=s-999&sessionId=sess-202&classId=4a
```

### Bus Checkin Mode
```
/scanner?mode=bus_checkin&routeId=route-1&sessionId=sess-303
```

### Emergency Locate Mode
```
/scanner?mode=emergency_locate&sessionId=sess-404&returnUrl=/student-affairs
```

### Return Mode
```
/scanner?mode=return&exitId=exit-007&teacherId=t-789&sessionId=sess-505
```

### Transfer Mode
```
/scanner?mode=transfer&teacherId=t-456&targetStudentId=s-123&sessionId=sess-606
```

### Card Issue Mode
```
/scanner?mode=card_issue&targetStudentId=s-789&sessionId=sess-707
```

---

**End of Plan**

*Last Updated: [Date]*  
*Version: 1.0*  
*Status: Ready for Implementation*
