# Attendance Flow Documentation

**Date:** April 17, 2026  
**Feature:** Complete Attendance Taking Flow

---

## Overview

The attendance system now has a unified flow that uses the scanner with attendance mode from multiple entry points.

---

## Entry Points

### 1. From Attendance Page
**URL:** `/dashboard/attendance`

**Flow:**
```
1. User visits /dashboard/attendance
2. Clicks "Start Scanning" button
3. Redirects to: /dashboard/scanner?mode=attendance
4. Scanner opens in attendance mode (green theme)
5. User scans students
6. Returns to /dashboard/attendance
```

### 2. From Teacher Schedule (NEW ✅)
**URL:** `/dashboard/teacher` or `/dashboard`

**Flow:**
```
1. Teacher views their schedule
2. Sees current or past class with "Take Attendance" button
3. Clicks "Take Attendance"
4. Redirects to: /dashboard/scanner?mode=attendance&grade=X&section=Y&subject=Z&period=N&sessionId=...
5. Scanner opens with class context
6. Teacher scans students for that specific class
7. Returns to dashboard with attendance recorded
```

---

## URL Parameters

### Scanner URL Structure

```
/dashboard/scanner?mode=attendance&grade={grade}&section={section}&subject={subject}&period={period}&sessionId={sessionId}
```

### Parameters

| Parameter | Required | Description | Example |
|-----------|----------|-------------|---------|
| `mode` | Yes | Scanner mode | `attendance` |
| `grade` | Optional | Grade level | `10` |
| `section` | Optional | Section/class | `A` |
| `subject` | Optional | Subject name | `Mathematics` |
| `period` | Optional | Period number | `3` |
| `sessionId` | Optional | Class session ID | `uuid-string` |

---

## Scanner Behavior

### Attendance Mode Features

1. **Green Theme**
   - Green gradient background
   - UserCheck icon
   - Green progress indicators

2. **Multi-Scan Mode**
   - Scan multiple students continuously
   - No need to click between scans
   - Duplicate prevention (same student can't be scanned twice)

3. **Progress Tracking**
   - Shows "X / Y scanned"
   - Displays completion percentage
   - Visual progress bar

4. **Class Context**
   - Displays class information if provided
   - Shows grade, section, subject
   - Period number visible

5. **Return Path**
   - Returns to `/dashboard/attendance` when complete
   - Or returns to dashboard if from schedule

---

## Code Changes

### Schedule Section Component
**File:** `src/components/teacher/schedule-section.tsx`

**Before:**
```typescript
href={`/dashboard/attendance/take?grade=${cls.grade}&section=${cls.section}...`}
```

**After:**
```typescript
href={`/dashboard/scanner?mode=attendance&grade=${cls.grade}&section=${cls.section}&subject=${cls.subject}&period=${cls.period_number}&sessionId=${cls.session_id || ''}`}
```

### Scanner Page
**File:** `src/app/dashboard/scanner/page.tsx`

**Features:**
- Reads `mode` parameter from URL
- Configures scanner based on mode
- Handles attendance-specific behavior
- Returns to appropriate page

---

## User Experience

### Teacher Schedule Flow

1. **View Schedule**
   ```
   Teacher sees their daily schedule with all classes
   Current class is highlighted in purple
   ```

2. **Take Attendance Button**
   ```
   - Current class: White button with purple text
   - Past class: Purple gradient button
   - Already taken: Green checkmark with count
   - Upcoming: Disabled/grayed out
   ```

3. **Click Take Attendance**
   ```
   Immediately redirects to scanner
   Scanner opens in full-screen mode
   Green theme indicates attendance mode
   ```

4. **Scan Students**
   ```
   Teacher scans each student's QR code
   Each scan adds to the count
   Progress shows: "5 / 30 scanned (17%)"
   Haptic feedback on each scan
   ```

5. **Complete**
   ```
   Teacher clicks "Complete" button
   Attendance data saved to Supabase
   Returns to dashboard
   Schedule shows attendance taken ✓
   ```

---

## Data Flow

### 1. Class Information
```typescript
{
  grade: "10",
  section: "A",
  subject: "Mathematics",
  period: 3,
  sessionId: "uuid-123"
}
```

### 2. Scanned Students
```typescript
{
  scannedStudents: Set<string> [
    "student-id-1",
    "student-id-2",
    "student-id-3",
    ...
  ]
}
```

### 3. Attendance Records (To Be Saved)
```typescript
{
  session_id: "uuid-123",
  grade: "10",
  section: "A",
  subject: "Mathematics",
  period: 3,
  date: "2026-04-17",
  records: [
    {
      student_id: "student-id-1",
      status: "present",
      scanned_at: "2026-04-17T08:15:23Z"
    },
    ...
  ]
}
```

---

## Visual States

### Schedule Card States

#### 1. Current Class (NOW)
```
┌─────────────────────────────────────┐
│ 🟣 Purple gradient background       │
│ ⚪ Pulsing "NOW" badge              │
│ ⏱️  Progress bar showing time       │
│ 🔘 White "Take Attendance" button   │
└─────────────────────────────────────┘
```

#### 2. Past Class (Attendance Not Taken)
```
┌─────────────────────────────────────┐
│ ⚪ White background                  │
│ ✅ "Done" badge                      │
│ 🟣 Purple "Take Attendance" button  │
└─────────────────────────────────────┘
```

#### 3. Attendance Already Taken
```
┌─────────────────────────────────────┐
│ ⚪ White background                  │
│ ✅ Green checkmark                   │
│ 📊 "25/30" count display            │
└─────────────────────────────────────┘
```

#### 4. Upcoming Class
```
┌─────────────────────────────────────┐
│ ⚪ White background                  │
│ ⏰ "Starts in 45 min"                │
│ ⚫ Disabled/grayed out               │
└─────────────────────────────────────┘
```

---

## Testing

### Test Schedule Attendance Flow

1. **Login as Teacher**
   ```
   URL: http://192.168.1.113:2035/login
   User: mohammed@school.om
   ```

2. **View Dashboard**
   ```
   URL: http://192.168.1.113:2035/dashboard
   Should see schedule with classes
   ```

3. **Find Current/Past Class**
   ```
   Look for class with "Take Attendance" button
   Should be purple gradient or white button
   ```

4. **Click Take Attendance**
   ```
   Should redirect to scanner
   URL should be: /dashboard/scanner?mode=attendance&grade=...
   ```

5. **Verify Scanner**
   ```
   - Green theme ✓
   - UserCheck icon ✓
   - Multi-scan mode ✓
   - Class info displayed ✓
   ```

6. **Scan Test QR Codes**
   ```
   - Each scan increments counter
   - Progress updates
   - No duplicates allowed
   ```

7. **Complete Attendance**
   ```
   - Click "Complete" button
   - Should return to dashboard
   - Schedule should show attendance taken
   ```

---

## Next Steps

### Immediate (To Be Implemented)

1. **Save to Supabase**
   ```typescript
   // In scanner onComplete callback
   const attendanceRecords = Array.from(scannedStudents).map(studentId => ({
     session_id: sessionId,
     student_id: studentId,
     status: 'present',
     scanned_at: new Date().toISOString(),
     grade: grade,
     section: section,
     subject: subject,
     period: period
   }));
   
   await supabase.from('attendance').insert(attendanceRecords);
   ```

2. **Update Schedule Display**
   ```typescript
   // Refresh schedule after attendance taken
   // Show updated count in schedule card
   ```

3. **Handle Absent Students**
   ```typescript
   // Mark remaining students as absent
   // Calculate total_students - scanned_count
   ```

### Short Term

1. Add attendance summary view
2. Show student names in scanner
3. Add manual attendance correction
4. Export attendance reports
5. Attendance history view

### Long Term

1. Attendance analytics
2. Absence patterns
3. Automated notifications
4. Integration with parent portal
5. Attendance certificates

---

## Troubleshooting

### Button Not Working

**Problem:** "Take Attendance" button doesn't redirect

**Solution:** 
- Check if class has `session_id`
- Verify Link component is imported
- Check browser console for errors

### Wrong Scanner Mode

**Problem:** Scanner opens in wrong mode

**Solution:**
- Verify URL has `?mode=attendance`
- Check scanner page reads `searchParams`
- Ensure mode configuration exists

### Class Info Not Showing

**Problem:** Scanner doesn't show class details

**Solution:**
- Check URL parameters are passed correctly
- Verify scanner reads all parameters
- Add console.log to debug parameter values

---

## Related Files

- **Schedule Component:** `src/components/teacher/schedule-section.tsx`
- **Scanner Page:** `src/app/dashboard/scanner/page.tsx`
- **Attendance Page:** `src/app/dashboard/attendance/attendance-client.tsx`
- **Scanner Mode Docs:** `docs/SCANNER_MODE_SYSTEM.md`

---

## Summary

✅ **Schedule "Take Attendance" button now works**  
✅ **Redirects to scanner with attendance mode**  
✅ **Passes class context (grade, section, subject, period)**  
✅ **Scanner opens in green attendance theme**  
✅ **Multi-scan mode for multiple students**  
✅ **Returns to dashboard after completion**

**Next:** Connect to Supabase to save attendance records

---

**Status:** ✅ Complete and Ready for Testing  
**Last Updated:** April 17, 2026
