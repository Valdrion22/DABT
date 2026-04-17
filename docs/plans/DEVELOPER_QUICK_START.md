# Scanner Developer Quick Start

## Getting Started

### 1. Run the Scanner in Dev Mode

```bash
# Start the dev server
npm run dev:web

# Open scanner page (dev mode auto-fills params)
http://localhost:3000/scanner
```

The scanner will automatically:
- Load 5 mock students
- Generate a session ID
- Set default class ID (3b)
- Enable dev mode features

### 2. Test Different Modes

```bash
# Attendance mode (default)
http://localhost:3000/scanner?mode=attendance

# Exit mode
http://localhost:3000/scanner?mode=exit

# Trust verify mode
http://localhost:3000/scanner?mode=trust_verify&targetStudentId=s-001

# Bus checkin mode
http://localhost:3000/scanner?mode=bus_checkin&routeId=route-1
```

### 3. Test Student List

1. Open scanner page
2. Click the student list button (shows "5/5" in dev mode)
3. See all 5 mock students
4. Switch between tabs: All | Present | Absent
5. Search for students by name
6. Tap a student to expand actions
7. Change status (Present/Absent/Late)
8. Swipe down to close

### 4. Test Session Summary

1. Open scanner page
2. Click the "Done" button
3. See session summary with statistics
4. View absent students list
5. Click "Save & Close" to complete

## Component Usage

### Using the Student List Sheet

```typescript
import { StudentListSheet } from '@/components/scanner/sheets/student-list-sheet';
import { useScannerSessionStore } from '@/lib/store/scanner-session-store';

function MyComponent() {
  const {
    students,
    isStudentListOpen,
    closeStudentList,
    updateStudentStatus,
  } = useScannerSessionStore();

  return (
    <StudentListSheet
      isOpen={isStudentListOpen}
      onClose={closeStudentList}
      students={students}
      onStudentStatusChange={updateStudentStatus}
    />
  );
}
```

### Using the Session Summary Sheet

```typescript
import { SessionSummarySheet } from '@/components/scanner/sheets/session-summary-sheet';

function MyComponent() {
  const { students, isSummaryOpen, closeSummary, completeSession } = 
    useScannerSessionStore();

  return (
    <SessionSummarySheet
      isOpen={isSummaryOpen}
      onClose={closeSummary}
      students={students}
      sessionInfo={{
        className: '3ب',
        scheduleId: 'schedule-1',
        mode: 'attendance',
      }}
      onSaveAndClose={async () => {
        await completeSession();
        window.history.back();
      }}
    />
  );
}
```

### Using the Scanner Session Store

```typescript
import { useScannerSessionStore } from '@/lib/store/scanner-session-store';

function MyComponent() {
  const {
    // State
    session,
    students,
    isStudentListOpen,
    
    // Actions
    initSession,
    addScan,
    updateStudentStatus,
    openStudentList,
  } = useScannerSessionStore();

  // Initialize session
  useEffect(() => {
    initSession({
      mode: 'attendance',
      classId: '3b',
      sessionId: 'sess-123',
    });
  }, []);

  // Add a scan
  const handleScan = (studentId: string) => {
    addScan({
      studentId,
      scanTime: new Date(),
      status: 'present',
      scanMethod: 'qr',
    });
  };

  // Update status
  const handleStatusChange = (studentId: string) => {
    updateStudentStatus(studentId, 'absent');
  };

  return (
    <div>
      <p>Scanned: {session?.scannedStudents.length || 0}</p>
      <button onClick={openStudentList}>View Students</button>
    </div>
  );
}
```

## Mock Data

### Available Mock Students

```typescript
const MOCK_STUDENTS = [
  {
    id: 's-001',
    fullNameAr: 'أحمد سالم محمد',
    fullNameEn: 'Ahmed Salem Mohamed',
    grade: 3,
    section: 'ب',
    attendanceRate: 0.92,
  },
  {
    id: 's-002',
    fullNameAr: 'فاطمة علي أحمد',
    fullNameEn: 'Fatima Ali Ahmed',
    grade: 3,
    section: 'ب',
    attendanceRate: 0.88,
  },
  // ... 3 more students
];
```

### Simulating QR Scans

In dev mode, the camera simulator allows you to:
1. Click "Tap to scan" to simulate a scan
2. Select a student from the dropdown
3. Click "Scan Selected" to scan that student
4. Click "Auto-scan All" to scan all students

## URL Parameters Reference

### Required Parameters by Mode

| Mode | Required Params | Example |
|------|----------------|---------|
| attendance | classId, scheduleId | `?mode=attendance&classId=3b&scheduleId=abc` |
| exit | teacherId | `?mode=exit&teacherId=t-789` |
| return | exitId | `?mode=return&exitId=exit-007` |
| trust_verify | targetStudentId, classId | `?mode=trust_verify&targetStudentId=s-001&classId=3b` |
| transfer | teacherId | `?mode=transfer&teacherId=t-456` |
| bus_checkin | routeId | `?mode=bus_checkin&routeId=route-1` |
| emergency_locate | (none) | `?mode=emergency_locate` |
| card_issue | targetStudentId | `?mode=card_issue&targetStudentId=s-001` |

### Optional Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| sessionId | string | Unique session ID | `sess-123` |
| sweep | boolean | Enable multi-scan mode | `true` |
| timeout | number | Auto-close after N seconds | `300` |
| returnUrl | string | Navigate here after complete | `/dashboard` |
| sound | boolean | Enable scan beep | `true` |
| lang | 'ar' \| 'en' | Language | `ar` |

## Debugging

### Debug Panel (Dev Mode Only)

The debug panel shows:
- Current mode
- Scan mode (single/multi)
- Scanned count
- Total students
- Session ID

Located at top-left of scanner page.

### Console Logs

```typescript
// QR detection
console.log('QR detected:', data, corners);

// Scan added
console.log('Successfully scanned student:', studentId);

// Duplicate detected
console.log('Already scanned:', studentId);

// Error
console.error('QR Error:', errorMessage);
```

### Browser DevTools

1. Open React DevTools
2. Find `ScannerContent` component
3. Inspect state:
   - `params`: URL parameters
   - `mode`: single/multi
   - `session`: Session data
   - `students`: Student roster

## Common Tasks

### Add a New Scanner Mode

1. Add mode to `ScanMode` type in `types.ts`
2. Add validation in `url-params.ts`
3. Add mode-specific logic in scanner page
4. Create mode-specific result sheet (Phase 6)

### Customize Student Card

Edit `apps/web/src/components/scanner/cards/student-card.tsx`:
- Change status colors
- Add new fields
- Modify action buttons
- Update animations

### Change Sheet Behavior

Edit `apps/web/src/components/scanner/sheets/sheet-container.tsx`:
- Adjust height states
- Change drag threshold
- Modify spring physics
- Update backdrop blur

## Testing Checklist

- [ ] Scanner page loads without errors
- [ ] URL parameters parse correctly
- [ ] Mock students load in dev mode
- [ ] Student list opens and closes
- [ ] Tabs switch smoothly
- [ ] Search filters work
- [ ] Status changes persist
- [ ] Summary shows correct stats
- [ ] All buttons work
- [ ] Animations are smooth

## Troubleshooting

### "Invalid or missing mode parameter"
- Add `?mode=attendance` to URL
- Or run in dev mode (auto-fills)

### "Students not loading"
- Check if `initSession()` was called
- Verify mock data is imported
- Check console for errors

### "Sheet not opening"
- Check `isStudentListOpen` state
- Verify `openStudentList()` is called
- Check for z-index conflicts

### "Status not updating"
- Check `updateStudentStatus()` is called
- Verify student ID matches
- Check store state in DevTools

## Next Steps

After Phase 4 & 5, you can:
1. Implement Phase 6: Scan Result Sheets
2. Add Phase 7: Animations & Micro-interactions
3. Integrate Phase 8: Session Persistence
4. Connect to backend APIs
5. Add real camera QR detection

## Resources

- [Scanner Redesign Plan](./SCANNER_REDESIGN_PLAN.md)
- [Component Flow Diagram](./SCANNER_COMPONENT_FLOW.md)
- [Implementation Summary](./PHASE_4_5_IMPLEMENTATION.md)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Zustand Docs](https://github.com/pmndrs/zustand)

---

Happy coding! 🚀
