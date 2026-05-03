# Attendance Review System - Implementation Guide

## Overview

Fixed attendance review/edit logic to separate visible attendance status from internal review workflow status. System now provides clean period-level grid with simple editing experience.

## Key Changes

### 1. Separated Status Concepts

**Before:**
- Single `status` field mixed attendance + workflow states
- `pending_review` shown as main status (wrong)
- Confusing for users

**After:**
- `attendance_status` enum: `present`, `excused_absent`, `unexcused_absent`
- `review_status` enum: `normal`, `pending_review`, `reviewed`, `corrected`
- `context_type` enum: tracks why student marked (exit, pickup, etc)

### 2. Period-Level Grid

**Location:** `/dashboard/attendance/review`

**Features:**
- 8 periods + daily absence column
- Hover shows details (time, teacher, context)
- Click opens edit modal
- Color-coded status badges
- Context badges (authorized exit, late, needs review)

**Performance:**
- Single batch query for all students/periods
- Single query for exits
- Client-side reconciliation
- 30s auto-refresh

### 3. Edit Modal

**Shows:**
- Student name + period info
- Current status + badges
- 3 status options only (حاضر, غائب بعذر, غائب بدون عذر)
- Reason field (required for excuse changes)
- Optional notes

**Validation:**
- Reason required when changing excuse status
- Reason required when converting absence to present
- Creates audit log on save
- Recalculates daily summary

### 4. Approved Exit Handling

**Rule:** Student on approved exit during period = present with context badge

**Display:**
- Status: حاضر (present)
- Badge: خارج بإذن (authorized exit)
- NOT counted as غائب بعذر

**If not returned:**
- Badge: لم يعد (not returned)
- Needs review flag

### 5. Teacher Pickup Handling

**Rule:** Student picked up by authorized teacher = present with context

**Display:**
- Status: حاضر (present)
- Badge: تم أخذه بواسطة معلم (picked up by teacher)
- NOT counted as absence

### 6. Daily Absence Logic

**Calculation:**
```
has_unexcused: at least one unexcused period
fully_excused: all periods excused
not_absent: all periods present/authorized
partial: mix of statuses
```

**Important:** Approved exits count as present, NOT excused absence

## Database Schema

### New Columns (attendance_logs)

```sql
attendance_status attendance_status_enum
review_status review_status_enum DEFAULT 'normal'
context_type attendance_context_type DEFAULT 'normal_attendance'
context_ref_id UUID
context_metadata JSONB
period_id INTEGER REFERENCES schedule_templates(id)
period_number INTEGER
date DATE
```

### New Enums

```sql
attendance_status_enum: present, excused_absent, unexcused_absent
review_status_enum: normal, pending_review, reviewed, corrected
attendance_context_type: normal_attendance, authorized_exit, teacher_pickup, health_card, project_card, admin_approved, late_arrival, early_dismissal
```

### Audit Log Updates

```sql
old_attendance_status TEXT
new_attendance_status TEXT
old_review_status TEXT
new_review_status TEXT
```

## API Endpoints

### GET /api/attendance/period-grid

**Query Params:**
- `date`: YYYY-MM-DD
- `grade`: string
- `section`: string
- `schoolId`: UUID

**Returns:**
```json
{
  "success": true,
  "data": {
    "date": "2026-05-03",
    "grade": "10",
    "section": "A",
    "periods": [
      { "id": 1, "number": 1, "name": "الحصة الأولى", "startTime": "07:30", "endTime": "08:15" }
    ],
    "students": [
      {
        "student": { "id": "uuid", "fullNameAr": "أحمد محمد", ... },
        "periods": [
          {
            "periodNumber": 1,
            "status": "present",
            "badges": ["authorized_exit"],
            "needsReview": false,
            ...
          }
        ],
        "dailyAbsence": "not_absent",
        "summary": { "total": 8, "present": 7, "excused": 1, "unexcused": 0 }
      }
    ]
  }
}
```

### POST /api/attendance/edit-period

**Body:**
```json
{
  "recordId": "uuid",
  "studentId": "uuid",
  "schoolId": "uuid",
  "date": "2026-05-03",
  "periodId": 1,
  "periodNumber": 1,
  "newStatus": "excused_absent",
  "reason": "مريض",
  "notes": "ملاحظات إضافية"
}
```

**Returns:**
```json
{
  "success": true,
  "message": "Attendance updated successfully"
}
```

## Functions

### reconcile_period_attendance(student_id, date, period_id)

**Purpose:** Reconcile attendance with exits/pickups for single period

**Returns:**
- `display_status`: attendance_status_enum
- `context_badges`: TEXT[]
- `needs_review`: BOOLEAN

**Logic:**
1. Check attendance record
2. If no record, check approved exit
3. If exit overlaps period → present + authorized_exit badge
4. If no record and no exit → unexcused_absent + needs_review
5. Add context badges based on context_type

### calculate_student_daily_attendance(student_id, date)

**Purpose:** Calculate daily summary from period records

**Returns:**
- `total_periods`: INTEGER
- `present_periods`: INTEGER
- `authorized_exit_periods`: INTEGER
- `excused_absent_periods`: INTEGER
- `unexcused_absent_periods`: INTEGER
- `late_periods`: INTEGER
- `daily_absence_status`: TEXT

**Logic:**
- Count periods by status
- Authorized exits count as present
- Daily absence = true if any unexcused period

## Migration Steps

### Phase 1: Schema (DONE)
```bash
psql -f migrations/fix_attendance_review_system_phase1_schema.sql
```

### Phase 2: Data Migration
```sql
-- Map old status to new attendance_status
UPDATE attendance_logs 
SET attendance_status = CASE 
  WHEN status = 'present' THEN 'present'::attendance_status_enum
  WHEN status IN ('excused', 'excused_absent') THEN 'excused_absent'::attendance_status_enum
  ELSE 'unexcused_absent'::attendance_status_enum
END;

-- Set review_status for pending records
UPDATE attendance_logs 
SET review_status = 'pending_review'::review_status_enum
WHERE current_status = 'pending_review';

-- Extract date from scanned_at
UPDATE attendance_logs 
SET date = DATE(scanned_at)
WHERE date IS NULL;
```

### Phase 3: Link Exits to Attendance
```sql
-- Find attendance records that overlap with approved exits
UPDATE attendance_logs al
SET 
  context_type = 'authorized_exit',
  context_ref_id = er.id
FROM exit_requests er
WHERE al.student_id = er.student_id
  AND al.date = DATE(er.requested_at)
  AND er.status = 'approved'
  AND al.context_type = 'normal_attendance';
```

### Phase 4: Recalculate Daily Summaries
```sql
-- Recalculate for all recent dates
SELECT recalculate_daily_attendance(
  student_id,
  school_id,
  date
)
FROM (
  SELECT DISTINCT student_id, school_id, date
  FROM attendance_logs
  WHERE date >= CURRENT_DATE - INTERVAL '30 days'
) AS recent;
```

## Testing Checklist

- [ ] `pending_review` not shown as main status
- [ ] `pending_review` appears only as badge
- [ ] Edit modal shows only 3 status options
- [ ] Period grid shows 1-8 + daily absence
- [ ] Hover shows period details
- [ ] Click opens edit modal
- [ ] Changing to excused requires reason
- [ ] Edit creates audit log
- [ ] Approved exit counts as present + authorized badge
- [ ] Approved exit NOT counted as excused absence
- [ ] Teacher pickup counts as present + context
- [ ] Daily absence false if no unexcused periods
- [ ] Daily absence true if unexcused exists
- [ ] Grid loads without per-cell queries
- [ ] RLS protects school_id
- [ ] TypeScript passes
- [ ] Lint passes

## Access Control

**Allowed Roles:**
- `teacher`: Can view/edit own class attendance
- `absence_officer`: Can view/edit all attendance in school
- `principal`: Can view/edit all attendance in school
- `admin`: Full access

**RLS Policies:**
- All queries filtered by `school_id`
- Teachers can only access their class_sessions
- Absence officers + principals can access all school data

## UI Components

### PeriodAttendanceGrid
**Path:** `src/features/attendance/components/period-attendance-grid.tsx`

**Props:**
- `date`: string
- `grade`: string
- `section`: string
- `schoolId`: string
- `onEditPeriod`: (data) => void

**Features:**
- Batch data loading
- Hover tooltips
- Click to edit
- Color-coded cells
- Context badges
- Auto-refresh (30s)

### EditPeriodModal
**Path:** `src/features/attendance/components/edit-period-modal.tsx`

**Props:**
- `isOpen`: boolean
- `onClose`: () => void
- `data`: EditPeriodData | null
- `schoolId`: string
- `date`: string

**Features:**
- 3 status options with icons
- Reason validation
- Optional notes
- Loading state
- Error handling
- Audit log creation

### AttendanceReviewClient
**Path:** `src/app/dashboard/attendance/review/attendance-review-client.tsx`

**Features:**
- Date picker
- Grade/section selectors
- Instructions card
- Grid display
- Modal integration
- Auto-refresh button

## Performance Notes

**Optimizations:**
- Single query for all students (not per-student)
- Single query for all periods (not per-period)
- Single query for exits (batch)
- Client-side reconciliation
- React Query caching
- 30s stale time

**Avoid:**
- Per-cell queries
- Per-student queries
- Nested loops in queries
- N+1 query patterns

## Future Enhancements

1. **Bulk Edit:** Select multiple cells, apply same status
2. **Export:** Export grid to Excel/PDF
3. **Filters:** Show only needs_review, only absences, etc
4. **History:** View edit history per student
5. **Notifications:** Alert when student needs review
6. **Mobile:** Responsive grid for tablets
7. **Keyboard Nav:** Arrow keys to navigate grid
8. **Quick Actions:** Right-click context menu

## Troubleshooting

### Grid not loading
- Check date format (YYYY-MM-DD)
- Verify grade/section exist in class_sessions
- Check RLS policies for user role
- Check browser console for errors

### Edit not saving
- Verify reason provided when required
- Check user has permission (role)
- Check school_id matches
- Check audit log for errors

### Daily absence wrong
- Run recalculate_daily_attendance function
- Check period records for student/date
- Verify approved exits linked correctly
- Check context_type values

### Status shows pending_review
- Old data not migrated
- Run Phase 2 migration
- Update attendance_status column
- Set review_status separately

## Support

For issues or questions:
1. Check this doc first
2. Check migration logs
3. Check API error responses
4. Check browser console
5. Check Supabase logs

---

**Status:** Phase 1-4 Complete
**Last Updated:** 2026-05-03
**Next:** Testing + Production Deployment
