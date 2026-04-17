# Scanner Redesign Plan

## Overview
Complete redesign of the scanner system to integrate it directly into each feature page (attendance, behavior, exit) rather than having a standalone `/scanner` route.

## Key Requirements

### 1. Scanner UI Improvements

#### Single Mode
- **Minimal UI**: Only show scanning shape/frame in the middle
- **Everything else as overlay**: Controls, counters, etc. float over the camera
- **Focus on scanning**: Clean, distraction-free experience

#### Multi Mode
- **Full camera screen**: Camera takes up entire viewport
- **Overlay controls**: All UI elements float over camera
- **Batch scanning**: Scan multiple QR codes quickly

### 2. Student List Management (Attendance)

#### Dock Features
- **Current student list button**: Shows all students in class
- **Present/Absent/Recorded indicators**: Visual status for each student
- **Done button**: Confirms final attendance and marks remaining as absent
- **Toggle view button**: Switch between present and absent lists

#### Attendance Rules
- **Absent → Present**: Must scan student's QR code
- **Present → Absent**: Must scan 2 students' cards (app chooses from absent list)
- **Final confirmation**: "Done" button confirms all absences

### 3. Exit Page Integration

#### Mode Selection Logic
- If only 1 student selected AND group allows single mode → Force single mode
- Single mode = scan QR by QR (not 3 at once)
- Multi mode = can scan multiple students

#### Quick Actions
- Add "Quick Exit" button in behavior page → goes to /exit
- Integrated scanner in exit page (no redirect to /scanner)

### 4. Behavior Page Integration

#### Scanner Integration
- Embedded scanner when "Scan QR" is selected
- No redirect to standalone /scanner
- Quick exit button to /exit page

### 5. Architecture Changes

#### Remove Standalone Scanner
- Remove `/dashboard/scanner` route
- Each feature has its own embedded scanner component
- Shared scanner logic in reusable hooks/components

#### Page-Specific Scanners
- `/dashboard/attendance` → Embedded attendance scanner
- `/dashboard/behavior` → Embedded behavior scanner  
- `/dashboard/exits` → Embedded exit scanner

## Implementation Plan

### Phase 1: Create Embedded Scanner Component
1. Extract scanner logic into reusable `<EmbeddedScanner>` component
2. Support both single and multi modes
3. Configurable overlays and controls
4. Mode-specific behavior (attendance, behavior, exit)

### Phase 2: Attendance Page Integration
1. Add embedded scanner to attendance page
2. Implement student list dock with present/absent toggle
3. Add "Done" button with absence confirmation
4. Implement scan rules (absent→present, present→absent)

### Phase 3: Exit Page Integration
1. Add embedded scanner to exit page
2. Implement single/multi mode selection logic
3. Add quick exit from behavior page

### Phase 4: Behavior Page Integration
1. Replace "Scan QR" redirect with embedded scanner
2. Add quick exit button to /exit

### Phase 5: Remove Standalone Scanner
1. Remove `/dashboard/scanner` route
2. Update all navigation to use embedded scanners
3. Clean up unused code

## Technical Details

### Component Structure
```
<EmbeddedScanner
  mode="attendance" | "behavior" | "exit"
  scanType="single" | "multi"
  onScan={(data) => void}
  onComplete={() => void}
  showStudentList={boolean}
  students={Student[]}
/>
```

### Scanner Modes

#### Attendance Mode
- Multi-scan by default
- Student list dock visible
- Present/absent toggle
- Done button confirms absences

#### Behavior Mode
- Single-scan by default
- Navigate to behavior form after scan
- No student list

#### Exit Mode
- Single or multi based on selection
- Verify exit permits
- Quick navigation from behavior

### UI Layout

#### Single Mode Layout
```
┌─────────────────────┐
│   [Back]  Title     │ ← Overlay header
├─────────────────────┤
│                     │
│    ┌─────────┐     │
│    │         │     │ ← Scanning frame only
│    │  SCAN   │     │
│    │         │     │
│    └─────────┘     │
│                     │
│  [Instructions]     │ ← Overlay text
│                     │
└─────────────────────┘
│   [Dock/Controls]   │ ← Overlay dock
└─────────────────────┘
```

#### Multi Mode Layout
```
┌─────────────────────┐
│ [Back] Title [Menu] │ ← Overlay header
│═════════════════════│
│                     │
│   FULL CAMERA       │
│   VIEWPORT          │
│                     │
│  [Count: 5/30]      │ ← Overlay counter
│                     │
│═════════════════════│
│ [Mode] [List] [Done]│ ← Overlay dock
└─────────────────────┘
```

## Files to Modify

### New Files
- `src/features/scanner/components/EmbeddedScanner.tsx`
- `src/features/scanner/components/StudentListDock.tsx`
- `src/features/scanner/components/AttendanceControls.tsx`

### Modified Files
- `src/app/dashboard/attendance/attendance-client.tsx`
- `src/app/dashboard/behavior/page.tsx`
- `src/app/dashboard/exits/page.tsx`
- `src/features/scanner/config/modes.ts`

### Removed Files
- `src/app/dashboard/scanner/page.tsx`
- `src/app/dashboard/scanner/scanner-client.tsx`

## Translation Keys Needed

### Scanner
- `scanner.singleMode` / `scanner.multiMode`
- `scanner.showPresent` / `scanner.showAbsent`
- `scanner.confirmAbsences`
- `scanner.scanToMarkPresent`
- `scanner.scanTwoToMarkAbsent`

### Attendance
- `attendance.studentList`
- `attendance.presentCount`
- `attendance.absentCount`
- `attendance.confirmDone`

## Next Steps
1. Review and approve this plan
2. Create EmbeddedScanner component
3. Integrate into attendance page first (most complex)
4. Test thoroughly
5. Roll out to behavior and exit pages
6. Remove standalone scanner route
