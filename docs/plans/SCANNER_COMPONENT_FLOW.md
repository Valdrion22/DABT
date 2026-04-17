# Scanner Component Flow Diagram

## Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Scanner Page                             │
│                  (scanner/page.tsx)                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         URL Parameter Parser                        │    │
│  │  parseURLParams(searchParams)                       │    │
│  │  → mode, classId, sessionId, etc.                   │    │
│  └────────────────────────────────────────────────────┘    │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │      Scanner Session Store (Zustand)                │    │
│  │  • initSession(params)                              │    │
│  │  • students: Student[]                              │    │
│  │  • session: ScanSession                             │    │
│  │  • isStudentListOpen                                │    │
│  │  • isSummaryOpen                                    │    │
│  └────────────────────────────────────────────────────┘    │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │         Camera Viewport / Simulator                 │    │
│  │  onQRDetected(data, corners)                        │    │
│  │  → extractStudentId                                 │    │
│  │  → addScan(student)                                 │    │
│  └────────────────────────────────────────────────────┘    │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Scanner Dock                           │    │
│  │  • Mode Toggle (single/multi)                       │    │
│  │  • Student List Button (27/30)                      │    │
│  │  • Done Button                                      │    │
│  └────────────────────────────────────────────────────┘    │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │         Student List Sheet                          │    │
│  │  ┌──────────────────────────────────────────┐      │    │
│  │  │  Tabs: All | Present | Absent            │      │    │
│  │  ├──────────────────────────────────────────┤      │    │
│  │  │  Search: [ابحث عن طالب...]              │      │    │
│  │  ├──────────────────────────────────────────┤      │    │
│  │  │  Student Cards:                          │      │    │
│  │  │  ┌────────────────────────────────┐     │      │    │
│  │  │  │ ● أحمد سالم محمد              │     │      │    │
│  │  │  │   Ahmed Salem Mohamed          │     │      │    │
│  │  │  │   الصف الثالث ب                │     │      │    │
│  │  │  │   [✓ حاضر] [✗ غائب] [⏰ متأخر] │     │      │    │
│  │  │  └────────────────────────────────┘     │      │    │
│  │  └──────────────────────────────────────────┘      │    │
│  └────────────────────────────────────────────────────┘    │
│                          ↓                                   │
│  ┌────────────────────────────────────────────────────┐    │
│  │       Session Summary Sheet                         │    │
│  │  ┌──────────────────────────────────────────┐      │    │
│  │  │  ✓ تم الانتهاء                           │      │    │
│  │  ├──────────────────────────────────────────┤      │    │
│  │  │  Statistics:                             │      │    │
│  │  │  [27 حاضر] [2 غائب] [1 متأخر]          │      │    │
│  │  ├──────────────────────────────────────────┤      │    │
│  │  │  Absent Students:                        │      │    │
│  │  │  • أحمد سالم محمد                        │      │    │
│  │  │  • فاطمة علي أحمد                        │      │    │
│  │  ├──────────────────────────────────────────┤      │    │
│  │  │  [📱 إرسال إشعارات الغياب (2)]          │      │    │
│  │  │  [💾 حفظ وإغلاق]                         │      │    │
│  │  │  [🔄 مسح مرة أخرى]                      │      │    │
│  │  └──────────────────────────────────────────┘      │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Initialization Flow
```
URL → parseURLParams() → initSession() → Load Students → Render UI
```

### 2. Scan Flow
```
QR Detected → extractStudentId() → Check Duplicate → addScan() → Update UI
```

### 3. Status Change Flow
```
Tap Student → Expand Card → Select Status → updateStudentStatus() → Update Store
```

### 4. Complete Session Flow
```
Tap Done → Open Summary → Calculate Stats → Send Notifications → Save & Close
```

## Component Hierarchy

```
ScannerPage
├── CameraViewport / CameraSimulator
├── ScannerDock
│   ├── ModeToggle
│   ├── StudentListButton
│   └── DoneButton
├── StudentListSheet
│   ├── SheetContainer
│   ├── SearchInput
│   ├── TabNavigation
│   └── StudentCard[]
└── SessionSummarySheet
    ├── SheetContainer
    ├── StatCards
    ├── AbsentList
    └── ActionButtons
```

## State Management

### Zustand Store Structure
```typescript
{
  // Session data
  session: {
    sessionId: string
    mode: ScanMode
    startedAt: Date
    scannedStudents: ScannedStudent[]
    totalExpected: number
    sessionComplete: boolean
  }
  
  // Student roster
  students: Student[] // with status updates
  
  // UI state
  isStudentListOpen: boolean
  isSummaryOpen: boolean
  
  // Actions
  initSession()
  addScan()
  updateStudentStatus()
  completeSession()
  openStudentList()
  closeStudentList()
  openSummary()
  closeSummary()
}
```

## URL Parameter Flow

### Example URLs

```
# Attendance Mode
/scanner?mode=attendance&classId=3b&scheduleId=abc-123&sweep=true
  ↓
{
  mode: 'attendance',
  classId: '3b',
  scheduleId: 'abc-123',
  sweep: true,
  sessionId: 'sess-1234567890-abc123' // auto-generated
}
  ↓
initSession() → Load roster for class 3b
  ↓
Render scanner in multi-scan mode

# Exit Mode
/scanner?mode=exit&teacherId=t-789
  ↓
{
  mode: 'exit',
  teacherId: 't-789',
  sessionId: 'sess-1234567890-def456'
}
  ↓
initSession() → Load teacher's current students
  ↓
Render scanner in single-scan mode
```

## Animation Flow

### Sheet Open Animation
```
User Action → openStudentList()
  ↓
isStudentListOpen = true
  ↓
SheetContainer renders
  ↓
Framer Motion: y: '100%' → y: 0
  ↓
Spring animation (damping: 30, stiffness: 300)
  ↓
Sheet visible
```

### Status Change Animation
```
Tap Student → setExpandedStudentId(id)
  ↓
StudentCard showActions = true
  ↓
Framer Motion: height: 0 → height: 'auto'
  ↓
Action buttons visible
  ↓
Tap Status → updateStudentStatus()
  ↓
Store updates → Re-render
  ↓
Card collapses
```

## Event Handlers

### Scanner Page Events
```typescript
// QR Detection
handleQRDetected(data, corners) {
  1. Validate QR format
  2. Extract student ID
  3. Check for duplicates
  4. Add scan to session
  5. Trigger pulse animation
  6. Play success sound
}

// Student List
handleStudentListClick() {
  openStudentList()
}

// Status Change
handleStatusChange(studentId, status) {
  updateStudentStatus(studentId, status)
}

// Complete Session
handleDoneClick() {
  openSummary()
}

// Save and Close
handleSaveAndClose() {
  completeSession()
  navigate(returnUrl || back)
}
```

## Reusable Components

### SheetContainer
```typescript
<SheetContainer
  isOpen={isOpen}
  onClose={onClose}
  initialHeight="half" // or "peek" or "full"
>
  {children}
</SheetContainer>
```

### StudentCard
```typescript
<StudentCard
  student={student}
  showActions={expanded}
  onStatusChange={(status) => updateStatus(student.id, status)}
/>
```

## Integration Points

### Backend API (Future)
```typescript
// Load roster
GET /api/v1/classes/:classId/roster
→ Student[]

// Submit scans
POST /api/v1/attendance/bulk
Body: { scans: ScannedStudent[] }

// Send notifications
POST /api/v1/notifications/absence
Body: { studentIds: string[] }
```

### IndexedDB (Future)
```typescript
// Save session
await db.put('sessions', session)

// Load interrupted session
const session = await db.get('sessions', sessionId)

// Offline queue
await db.put('offline-queue', {
  endpoint: '/api/v1/attendance/bulk',
  body: scans
})
```

## Error Handling

### URL Parameter Errors
```
Invalid URL → parseURLParams() throws
  ↓
Catch in useEffect
  ↓
setError(message)
  ↓
Render error screen with "Go Back" button
```

### QR Detection Errors
```
Invalid QR → isErrorQR() returns { isError: true }
  ↓
Show error overlay
  ↓
Display Arabic error message
  ↓
Auto-dismiss after 2.5s
```

## Dev Mode Features

### Mock Data
```typescript
// 5 sample students loaded automatically
const students = getAllMockStudents()

// Auto-generated session ID
sessionId: `dev-${Date.now()}`

// Default URL params
classId: '3b'
teacherId: 'teacher-dev'
```

### Debug Panel
```
Shows:
- Current mode
- Scan mode (single/multi)
- Scanned count
- Total students
- Session ID (truncated)
```

---

This flow diagram shows how all components work together to create a seamless scanning experience!
