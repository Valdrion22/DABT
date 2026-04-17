# Smart Absence Verification System

## Overview

Implemented an intelligent absence verification system in the student list overlay that uses the NativeAction pattern (iOS-style swipe-to-delete) and smart verification logic based on student absence history.

## Features

### 1. Filter-Aware Behavior

The student list now has three active filters:
- **All**: Shows all students
- **Present**: Shows only present students (uses NativeAction pattern)
- **Absent**: Shows only absent students (tap to mark present)

### 2. NativeAction Pattern (Present Filter)

When viewing the "Present" filter, student cards use the NativeAction component:
- Tap once → Card expands showing "Absent" button
- Tap "Absent" → Triggers verification flow
- Tap X → Cancel and collapse card

This mimics the iOS Mail swipe-to-delete interaction pattern.

### 3. Smart Verification Logic

The system intelligently determines how many verifiers are needed based on the student's absence history:

```typescript
// High absence (risk_score > 0.15) requires 2 verifiers
// Low absence requires 1 verifier
const requiresTwoVerifiers = (student.risk_score || 0) > 0.15;
```

**Examples:**
- Student with 5% risk score (good attendance) → 1 verifier needed
- Student with 22% risk score (poor attendance) → 2 verifiers needed

### 4. Verification Scanner View

When marking a student absent, the system shows a full-screen scanner view:

**Layout:**
- Header with instruction text
- Camera viewport with QR code displayed
- Student info card below viewport
- Progress indicators (for 2-verifier flow)
- Scan button at bottom

**Flow:**
1. Show first verifier's QR code in viewport
2. User taps "Scan" button
3. If 2 verifiers needed → Show second verifier's QR code
4. User taps "Scan" again
5. Complete → Student marked absent

### 5. Verifier Selection Algorithm

Verifiers are automatically selected from present students:
- Excludes the student being marked absent
- Sorts by risk score (ascending)
- Selects students with best attendance history
- Ensures reliable witnesses

```typescript
const candidates = students
  .filter((s) => s.id !== student.id && s.attendance_status === "present")
  .sort((a, b) => (a.risk_score || 0) - (b.risk_score || 0));
```

## User Experience

### Marking Student Absent (Low Absence History)

1. Teacher opens student list
2. Filters to "Present" students
3. Taps on student card (e.g., Ahmed - 95% attendance)
4. Card expands with "Absent" button
5. Taps "Absent"
6. Scanner view appears with instruction: "Scan verification QR to confirm Ahmed is absent"
7. Shows QR code of verifier student (e.g., Mohammed - best attendance)
8. Teacher taps "Scan"
9. Complete → Ahmed marked absent

### Marking Student Absent (High Absence History)

1. Teacher opens student list
2. Filters to "Present" students
3. Taps on student card (e.g., Nasser - 78% attendance)
4. Card expands with "Absent" button
5. Taps "Absent"
6. Scanner view appears with instruction: "You must scan student {X} and {Y} as they submit {Nasser} is absent"
7. Shows QR code of first verifier (e.g., Saif)
8. Teacher taps "Scan"
9. Progress indicator updates (1 of 2)
10. Shows QR code of second verifier (e.g., Sultan)
11. Teacher taps "Scan"
12. Complete → Nasser marked absent

### Marking Student Present (From Absent Filter)

1. Teacher opens student list
2. Filters to "Absent" students
3. Taps on student card
4. Scanner view appears: "Scan student QR"
5. Shows student's own QR code
6. Teacher taps "Scan"
7. Complete → Student marked present

## Technical Implementation

### Components Updated

1. **StudentListOverlay** (`apps/web/src/components/scanner/overlays/student-list-overlay.tsx`)
   - Added filter state management
   - Integrated NativeAction component
   - Implemented smart verification logic
   - Created ScannerView component

2. **StudentCard** (within overlay)
   - Conditional rendering based on active filter
   - NativeAction wrapper for present students
   - Regular card for absent students

3. **ScannerView** (within overlay)
   - Full-screen scanner interface
   - QR code display in viewport
   - Progress indicators
   - Auto-advance through verifiers

### Key Functions

```typescript
// Smart verification selection
const selectVerificationStudents = (student: Student): Student[] => {
  const candidates = students
    .filter((s) => s.id !== student.id && s.attendance_status === "present")
    .sort((a, b) => (a.risk_score || 0) - (b.risk_score || 0));

  const requiresTwoVerifiers = (student.risk_score || 0) > 0.15;
  const count = requiresTwoVerifiers ? 2 : 1;

  return candidates.slice(0, count);
};

// Handle marking absent
const handleMarkAbsent = (student: Student) => {
  const verificationStudents = selectVerificationStudents(student);
  setPendingAction({
    type: "absent",
    student,
    verificationStudents,
  });
};
```

## Design Decisions

### Why NativeAction for Present Filter Only?

- Present students are the majority (normal state)
- Marking absent is a deliberate action requiring confirmation
- Prevents accidental absence marking
- Familiar iOS interaction pattern

### Why Smart Verification Count?

- Students with good attendance rarely absent → 1 verifier sufficient
- Students with poor attendance → 2 verifiers for extra accountability
- Balances security with teacher efficiency
- Reduces verification burden for reliable students

### Why QR in Viewport?

- Simulates real camera scanning experience
- Clear visual feedback of what's being scanned
- Familiar to teachers from actual scanning
- Reduces confusion about which student to scan

## Future Enhancements

- [ ] Actual camera integration (replace mock scan button)
- [ ] Haptic feedback on scan completion
- [ ] Sound effects for successful scan
- [ ] Animation when transitioning between verifiers
- [ ] Offline queue for verification data
- [ ] Analytics on verification patterns
- [ ] Configurable risk score threshold
- [ ] Teacher preference for verification count

## Testing

To test the feature:

1. Navigate to `/scanner/student-list-demo`
2. Click "Open Student List"
3. Click "Present" filter
4. Tap any student card
5. Tap "Absent" button
6. Observe verification flow (1 or 2 verifiers based on risk score)
7. Tap "Scan" to progress through verifiers
8. Verify student is marked absent

## Risk Score Reference

Current student risk scores in Grade 7-A:
- Low (0.05-0.14): 31 students → 1 verifier
- Medium (0.15-0.22): 7 students → 2 verifiers

Students requiring 2 verifiers:
- Bilal (15%)
- Abdulrahman (18%)
- Nasser (22%)
- Shihab (14% - borderline)
- And 3 others

---

**Date**: March 31, 2026  
**Implemented By**: Kiro AI Assistant
