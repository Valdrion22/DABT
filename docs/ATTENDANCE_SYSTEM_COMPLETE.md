# Attendance System - Complete Integration Guide

## Overview
The attendance system is now fully integrated with Supabase, using real teacher schedules and student data. Teachers can only take attendance during their scheduled class times.

## System Architecture

### 1. Database Tables

#### `schedule_templates`
Stores the teacher's weekly schedule:
- `teacher_id` - Links to teacher's person_id
- `day_of_week` - Day name (monday, tuesday, etc.)
- `period_number` - Period number (1, 2, 3, etc.)
- `start_time` - Class start time (HH:MM)
- `end_time` - Class end time (HH:MM)
- `grade` - Grade level (10, 11, 12)
- `section` - Section (A, B, C)
- `subject_name` - Subject name

#### `scan_sessions`
Tracks attendance taking sessions:
- `id` - Session UUID
- `school_id` - School identifier
- `teacher_id` - Teacher's person_id
- `mode` - 'attendance', 'exit', 'behavior'
- `grade`, `section`, `subject`, `period_number` - Class info
- `started_at`, `ended_at` - Session timing
- `status` - 'active', 'completed', 'cancelled'
- `total_scans`, `unique_students` - Statistics

#### `scan_events`
Individual QR scan records:
- `id` - Event UUID
- `session_id` - Links to scan_sessions
- `person_id` - Student's person_id (from QR code)
- `timestamp` - Scan time
- `scanner_location` - Location description
- `card_type` - 'standard' or 'pulse'

#### `students`
Student roster:
- `id` - Database ID
- `person_id` - Used for QR scanning
- `grade`, `section` - Class assignment
- `full_name_ar`, `full_name_en` - Names

## Data Flow

### Step 1: Teacher Opens Attendance Page
```
URL: https://192.168.1.110:2035/dashboard/attendance
  ↓
Component: AttendancePageClient
  ↓
API Call: GET /api/attendance/schedule
  ↓
Query: schedule_templates WHERE teacher_id = current_teacher AND day_of_week = today
  ↓
Returns: Teacher's schedule for today with attendance status
```

### Step 2: Schedule Display Logic

The API determines class status based on current time:

```typescript
const currentTime = "09:30"; // Current time

// For each period:
if (currentTime >= end_time) {
  status = 'past';        // Class already finished
} else if (currentTime >= start_time && currentTime < end_time) {
  status = 'current';     // Class is happening NOW
} else {
  status = 'upcoming';    // Class hasn't started yet
}
```

**UI Behavior:**
- **Current Class**: Highlighted with purple border, shows "NOW" badge, prominent "Take Attendance" button
- **Past Classes**: Grayed out, shows attendance results if taken
- **Upcoming Classes**: Normal display, "Later" badge, button disabled

### Step 3: Teacher Clicks "Take Attendance"

Only available when:
- Class is current OR past (within same day)
- Attendance hasn't been taken yet

```
Button Click
  ↓
URL: /dashboard/attendance/scanner?grade=10&section=A&subject=Math&period=1
  ↓
Component: ScannerClient
  ↓
API Call: GET /api/attendance/session?grade=10&section=A
  ↓
Query: students WHERE grade='10' AND section='A' AND is_active=true
  ↓
Returns: List of students with person_ids for scanning
```

### Step 4: QR Code Scanning

```
Student scans QR code containing person_id: 12345
  ↓
Scanner validates: Is this person_id in our roster?
  ↓
If YES:
  - Mark as present in memory
  - Show green checkmark
  - Update count: "1/28" → "2/28"
  - Play haptic feedback
  ↓
If NO (duplicate):
  - Show red flash
  - Don't increment count
```

### Step 5: Save Attendance

```
Teacher clicks "Done"
  ↓
API Call: POST /api/attendance/session
Body: {
  scannedPersonIds: [12345, 12346, 12347],
  classData: { grade: "10", section: "A", subject: "Math", period: 1 }
}
  ↓
1. Create scan_session:
   INSERT INTO scan_sessions (
     school_id, teacher_id, mode, grade, section, subject, 
     period_number, started_at, location, status
   )
  ↓
2. Create scan_events for each student:
   INSERT INTO scan_events (
     session_id, person_id, school_id, timestamp, scanner_location
   )
  ↓
3. Update scan_session:
   UPDATE scan_sessions SET 
     ended_at = NOW(),
     total_scans = 25,
     unique_students = 25,
     status = 'completed'
  ↓
Returns: { success: true, sessionId: "uuid", saved: 25 }
  ↓
Scanner shows success toast
  ↓
Redirects back to attendance page
  ↓
Schedule now shows: "✓ 25/28" for that class
```

## API Endpoints

### GET /api/attendance/schedule
**Purpose**: Get teacher's schedule for today with attendance status

**Authentication**: Required (JWT token)

**Response**:
```json
{
  "success": true,
  "schedule": [
    {
      "id": "1",
      "period_number": 1,
      "subject": "Mathematics",
      "grade": "10",
      "section": "A",
      "start_time": "07:30",
      "end_time": "08:15",
      "session_id": "uuid-or-null",
      "attendance_taken": false,
      "present_count": 0,
      "total_students": 28,
      "status": "current"
    }
  ],
  "total": 5
}
```

**Status Values**:
- `past` - Class finished, can still take attendance
- `current` - Class happening now, highlighted
- `upcoming` - Class not started, button disabled

### GET /api/attendance/session
**Purpose**: Get students for a class

**Parameters**:
- `grade` (required) - Grade level
- `section` (required) - Section letter
- `session` (optional) - Existing session ID to load previous attendance

**Response**:
```json
{
  "success": true,
  "students": [
    {
      "id": "12345",              // person_id for scanning
      "studentDbId": 67,          // database ID
      "nameEn": "Ahmed Ali",
      "nameAr": "أحمد علي",
      "studentId": "S001",
      "grade": "10",
      "section": "A",
      "isPresent": false,
      "scannedAt": null
    }
  ],
  "total": 28
}
```

### POST /api/attendance/session
**Purpose**: Save attendance for a session

**Body**:
```json
{
  "sessionId": "uuid-optional",
  "scannedPersonIds": [12345, 12346, 12347],
  "classData": {
    "grade": "10",
    "section": "A",
    "subject": "Math",
    "period": 1
  }
}
```

**Response**:
```json
{
  "success": true,
  "sessionId": "uuid",
  "saved": 25,
  "message": "Successfully saved attendance for 25 students"
}
```

## Security Features

### Row Level Security (RLS)
All tables have RLS enabled with policies:

```sql
-- Teachers can only see their school's data
CREATE POLICY scan_sessions_select_same_school ON scan_sessions
  FOR SELECT
  USING (school_id = public.get_user_school_id());

-- Teachers can only create sessions for their school
CREATE POLICY scan_sessions_insert_teacher ON scan_sessions
  FOR INSERT
  WITH CHECK (school_id = public.get_user_school_id());
```

### Multi-Tenant Isolation
- Every query filters by `school_id`
- Teachers cannot access other schools' data
- RLS enforces this at database level

### Authentication
- All API routes check `supabase.auth.getSession()`
- Requires valid authenticated user
- Extracts `school_id` from user metadata

## Setup Instructions

### 1. Run SQL Migration
```sql
-- In Supabase SQL Editor, run:
-- File: scripts/sql/03-attendance-SIMPLE-FIX.sql

-- This will:
-- ✓ Add missing columns to scan_sessions
-- ✓ Create scan_events table
-- ✓ Enable RLS
-- ✓ Create policies
-- ✓ Add indexes
```

### 2. Verify Tables Exist
```sql
-- Check tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('scan_sessions', 'scan_events', 'students', 'schedule_templates');

-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('scan_sessions', 'scan_events');
```

### 3. Add Teacher Schedule
```sql
-- Example: Add schedule for a teacher
INSERT INTO schedule_templates (
  school_id,
  teacher_id,
  day_of_week,
  period_number,
  start_time,
  end_time,
  grade,
  section,
  subject_name,
  is_active
) VALUES (
  'your-school-uuid',
  12345,  -- teacher's person_id
  'monday',
  1,
  '07:30',
  '08:15',
  '10',
  'A',
  'Mathematics',
  true
);
```

### 4. Test the Flow

1. **Login as teacher**
   - Navigate to: https://192.168.1.110:2035/dashboard/attendance

2. **Verify schedule loads**
   - Should see today's classes
   - Current class highlighted
   - Past/upcoming classes shown

3. **Take attendance**
   - Click "Take Attendance" on current class
   - Scanner opens with student list
   - Scan QR codes
   - Click "Done"

4. **Verify data saved**
   ```sql
   -- Check scan_sessions
   SELECT * FROM scan_sessions 
   WHERE school_id = 'your-school-uuid' 
   ORDER BY started_at DESC LIMIT 5;
   
   -- Check scan_events
   SELECT * FROM scan_events 
   WHERE session_id = 'session-uuid';
   ```

## Troubleshooting

### Issue: Schedule not loading
**Check**:
1. Teacher has `person_id` in users table
2. Schedule templates exist for teacher
3. `day_of_week` matches today (lowercase: 'monday', 'tuesday', etc.)

```sql
-- Verify teacher
SELECT id, person_id, full_name_en FROM users WHERE id = 'user-uuid';

-- Verify schedule
SELECT * FROM schedule_templates 
WHERE teacher_id = 12345 
AND day_of_week = 'monday';
```

### Issue: Students not loading
**Check**:
1. Students exist for grade/section
2. Students have `person_id` set
3. Students are `is_active = true`

```sql
SELECT id, person_id, full_name_ar, grade, section 
FROM students 
WHERE grade = '10' AND section = 'A' AND is_active = true;
```

### Issue: Attendance not saving
**Check**:
1. RLS policies are correct
2. User has permission
3. Check browser console for errors

```sql
-- Test RLS function
SELECT public.get_user_school_id();

-- Should return your school UUID
```

## Performance Optimizations

### Indexes Created
```sql
-- Fast schedule lookups
CREATE INDEX idx_schedule_templates_teacher_day 
ON schedule_templates(teacher_id, day_of_week);

-- Fast student lookups
CREATE INDEX idx_students_grade_section 
ON students(school_id, grade, section);

-- Fast scan event lookups
CREATE INDEX idx_scan_events_session 
ON scan_events(session_id);
```

### Caching Strategy
- Schedule cached in component state
- Students cached after first load
- No re-fetch on every scan

## Future Enhancements

### 1. Late Detection
```typescript
// Compare scan time with class start time
const scanTime = new Date(scannedAt);
const classStart = new Date(`${today} ${start_time}`);
const minutesLate = (scanTime - classStart) / 60000;

if (minutesLate > 5) {
  status = 'late';
  late_minutes = Math.floor(minutesLate);
}
```

### 2. Automatic Session Creation
```typescript
// Auto-create session when class starts
// Cron job or trigger at start_time
```

### 3. Parent Notifications
```typescript
// Send SMS/email when student is absent
// After attendance is saved
```

### 4. Analytics Dashboard
```typescript
// Attendance trends over time
// Student patterns
// Class comparisons
```

## Summary

✅ **Complete Integration**
- Real teacher schedules from `schedule_templates`
- Real student data from `students`
- Real-time attendance tracking
- Secure multi-tenant isolation

✅ **Time-Based Access Control**
- Teachers can only take attendance during/after class time
- Current class highlighted
- Past classes show results
- Upcoming classes disabled

✅ **Full Data Persistence**
- All scans saved to `scan_events`
- Session tracking in `scan_sessions`
- Statistics automatically calculated
- Audit trail maintained

✅ **Production Ready**
- RLS enabled on all tables
- Proper authentication
- Error handling
- Performance optimized

---

**Status**: ✅ Complete and Production Ready  
**Last Updated**: April 19, 2026  
**Version**: 3.0.0 (Full Supabase Integration with Schedule)
