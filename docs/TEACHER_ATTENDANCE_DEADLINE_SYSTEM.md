# Teacher Attendance Recording Deadline System

## Overview

This system implements automatic enforcement of teacher attendance recording deadlines and strict student daily attendance rules.

## Features Implemented

### 1. Teacher Recording Deadline (10 Minutes)

**Rule**: Teachers must record student attendance within 10 minutes after the lesson ends.

**Implementation**:
- Database migration adds `recording_deadline_at` field to `attendance_sessions`
- Deadline is automatically calculated when session opens: `period_end_time + 10 minutes`
- Trigger `set_attendance_recording_deadline()` sets deadline on session creation

**Files**:
- `supabase/migrations/20250507000001_teacher_attendance_deadline.sql`

### 2. Auto-Cancellation of Overdue Sessions

**Rule**: If teacher doesn't record attendance within deadline, the session is automatically cancelled.

**Implementation**:
- Function `check_and_cancel_overdue_attendance_sessions()` finds and cancels overdue sessions
- Sets `status = 'cancelled'` and `is_auto_cancelled = true`
- Sets `cancellation_reason = 'غياب حصتك ملغي - لم يتم تسجيل الحضور خلال 10 دقائق من انتهاء الحصة'`
- Cron job runs every 5 minutes to check for overdue sessions

**Files**:
- `src/app/api/cron/check-attendance-deadlines/route.ts` - Cron endpoint
- Migration SQL - Database function

### 3. Teacher Violation Tracking

**Rule**: Track teachers who miss recording deadlines and notify admin staff.

**Implementation**:
- New table `teacher_attendance_violations` stores violation records
- Each cancelled session creates a violation record
- Tracks: teacher, session, period, section, date, deadline
- Function `notify_teacher_attendance_violations()` sends notifications

**Notifications sent to**:
- Principal (`principal`)
- Vice Principal (`vice_principal`)
- Attendance Officer (`attendance_officer`)

**Notification Priority**:
- 3+ violations in 7 days: HIGH priority
- 2 violations in 7 days: MEDIUM priority
- 1 violation: LOW priority

**Files**:
- Migration SQL - Table and functions
- `src/app/dashboard/attendance/violations/page.tsx` - Violations dashboard

### 4. Student Daily Attendance Rule

**Rule**: Student must attend ALL lessons to get full day attendance. Missing even ONE lesson without excuse = absent for the entire day.

**Implementation**:
- Updated `refresh_daily_attendance_summary()` function
- Logic:
  ```
  IF student has ANY unexcused absence → daily status = ABSENT
  ELSE IF all absences are excused → daily status = EXCUSED
  ELSE IF student was late to any lesson → daily status = LATE
  ELSE → daily status = PRESENT
  ```
- Only counts finalized sessions (not cancelled ones)

**Files**:
- Migration SQL - Updated function

### 5. UI Components

**Session Deadline Warning**:
- Shows countdown timer for teachers
- Urgent warning when < 5 minutes remaining
- Shows cancellation message if session auto-cancelled

**Violations Dashboard**:
- View all teacher violations (last 30 days)
- Grouped by teacher with statistics
- Shows recent violations (last 7 days)
- Accessible to: admin, principal, vice_principal, attendance_officer

**Files**:
- `src/components/attendance/session-deadline-warning.tsx`
- `src/app/dashboard/attendance/violations/page.tsx`

## Database Schema Changes

### New Tables

#### `teacher_attendance_violations`
```sql
- id: uuid (PK)
- school_id: uuid (FK → schools)
- teacher_profile_id: uuid (FK → profiles)
- session_id: uuid (FK → attendance_sessions)
- violation_type: text ('missed_deadline', 'late_recording')
- period_id: uuid (FK → periods)
- section_id: uuid (FK → sections)
- attendance_date: date
- deadline_at: timestamptz
- detected_at: timestamptz
- notified_at: timestamptz
- notification_sent_to: text[]
- created_at, updated_at: timestamptz
```

#### `notifications` (if not exists)
```sql
- id: uuid (PK)
- school_id: uuid (FK → schools)
- recipient_id: uuid (FK → profiles)
- title: text
- message: text
- type: text
- priority: text ('low', 'medium', 'high')
- related_entity_type: text
- related_entity_id: uuid
- action_url: text
- is_read: boolean
- read_at: timestamptz
- created_at, updated_at: timestamptz
```

### Modified Tables

#### `attendance_sessions`
```sql
+ recording_deadline_at: timestamptz
+ is_auto_cancelled: boolean (default false)
+ cancellation_reason: text
```

## Cron Job Setup

### Supabase pg_cron Configuration

Add this to your Supabase SQL Editor:

```sql
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the attendance deadline check (every 5 minutes)
SELECT cron.schedule(
  'check-attendance-deadlines',
  '*/5 * * * *',
  $$
  SELECT
    net.http_post(
      url := 'https://your-domain.com/api/cron/check-attendance-deadlines',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.cron_secret')
      )
    ) AS request_id;
  $$
);
```

### Environment Variables

Add to `.env.local`:
```
CRON_SECRET=your-secure-random-secret-here
```

Store in Supabase Vault:
```sql
INSERT INTO vault.secrets (name, secret)
VALUES ('cron_secret', 'your-secure-random-secret-here');

-- Grant access to the secret
GRANT USAGE ON SCHEMA vault TO postgres;
```

## Usage

### For Teachers

1. **Open attendance session** - Deadline is automatically set (period end + 10 minutes)
2. **Scan student cards** - Record attendance before deadline
3. **View deadline warning** - Component shows countdown timer
4. **Finalize session** - Must be done before deadline

If deadline is missed:
- Session is automatically cancelled
- Message shown: "غياب حصتك ملغي" (Your lesson attendance is cancelled)
- Violation record created
- Admin staff notified

### For Admin Staff

1. **View violations dashboard** - `/dashboard/attendance/violations`
2. **Monitor teacher compliance** - See who misses deadlines repeatedly
3. **Receive notifications** - Automatic alerts for violations
4. **Take action** - Follow up with teachers who have repeated violations

### For Students

- **Daily attendance calculation** - Must attend ALL lessons
- **One absence = full day absent** - Unless excused
- **Cancelled sessions don't count** - If teacher doesn't record, lesson is cancelled

## Testing

### Test Deadline System

1. Create an attendance session
2. Wait for deadline to pass (or manually update `recording_deadline_at` in database)
3. Run cron job manually:
   ```bash
   curl -X POST https://your-domain.com/api/cron/check-attendance-deadlines \
     -H "Authorization: Bearer YOUR_CRON_SECRET"
   ```
4. Verify session is cancelled
5. Check violations table for new record
6. Check notifications for admin staff

### Test Student Daily Attendance

1. Create multiple attendance sessions for a student
2. Mark student absent in one session
3. Mark student present in all other sessions
4. Finalize all sessions
5. Check `attendance_daily_summary` - should show status = 'absent'

## Migration Deployment

### Apply Migration

```bash
# Using Supabase CLI
supabase db push

# Or apply directly in Supabase SQL Editor
# Copy contents of supabase/migrations/20250507000001_teacher_attendance_deadline.sql
```

### Verify Migration

```sql
-- Check new columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'attendance_sessions' 
  AND column_name IN ('recording_deadline_at', 'is_auto_cancelled', 'cancellation_reason');

-- Check new tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_name IN ('teacher_attendance_violations', 'notifications');

-- Check functions exist
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name IN (
  'set_attendance_recording_deadline',
  'check_and_cancel_overdue_attendance_sessions',
  'notify_teacher_attendance_violations'
);
```

## Monitoring

### Key Metrics to Monitor

1. **Violation Rate**: Number of violations per week
2. **Repeat Offenders**: Teachers with 3+ violations in 7 days
3. **Cancellation Rate**: Percentage of sessions auto-cancelled
4. **Notification Delivery**: Ensure notifications are sent successfully

### Queries for Monitoring

```sql
-- Violations this week
SELECT COUNT(*) 
FROM teacher_attendance_violations 
WHERE detected_at >= NOW() - INTERVAL '7 days';

-- Teachers with most violations
SELECT 
  p.full_name_ar,
  COUNT(*) as violation_count
FROM teacher_attendance_violations v
JOIN profiles p ON p.id = v.teacher_profile_id
WHERE v.detected_at >= NOW() - INTERVAL '30 days'
GROUP BY p.id, p.full_name_ar
ORDER BY violation_count DESC
LIMIT 10;

-- Cancellation rate
SELECT 
  COUNT(*) FILTER (WHERE is_auto_cancelled = true) as cancelled,
  COUNT(*) as total,
  ROUND(100.0 * COUNT(*) FILTER (WHERE is_auto_cancelled = true) / COUNT(*), 2) as cancellation_rate_pct
FROM attendance_sessions
WHERE attendance_date >= CURRENT_DATE - INTERVAL '30 days';
```

## Troubleshooting

### Cron Job Not Running

1. Check pg_cron is enabled: `SELECT * FROM pg_extension WHERE extname = 'pg_cron';`
2. Check cron schedule: `SELECT * FROM cron.job;`
3. Check cron logs: `SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 10;`
4. Verify CRON_SECRET is correct

### Notifications Not Sent

1. Check notifications table: `SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10;`
2. Verify recipient roles exist: `SELECT * FROM profile_roles WHERE role IN ('principal', 'vice_principal', 'attendance_officer');`
3. Check function execution: Run `SELECT notify_teacher_attendance_violations();` manually

### Deadline Not Set

1. Check trigger exists: `SELECT * FROM pg_trigger WHERE tgname = 'set_recording_deadline';`
2. Verify period end times are set: `SELECT * FROM periods WHERE ends_at IS NULL;`
3. Check session creation: Ensure `status = 'open'` when created

## Future Enhancements

1. **Grace Period**: Allow configurable grace period (currently fixed at 10 minutes)
2. **Excuse System**: Allow teachers to request deadline extensions
3. **Analytics Dashboard**: Visualize violation trends over time
4. **SMS Notifications**: Send SMS to teachers approaching deadline
5. **Automated Reports**: Weekly summary emails to admin staff
6. **Teacher Self-Service**: Allow teachers to view their own violation history

## Arabic Messages

### For Teachers
- "غياب حصتك ملغي" - Your lesson attendance is cancelled
- "لم يتم تسجيل الحضور خلال 10 دقائق من انتهاء الحصة" - Attendance was not recorded within 10 minutes of lesson end
- "الوقت المتبقي" - Time remaining
- "يجب تسجيل الحضور قبل انتهاء المهلة" - Must record attendance before deadline expires

### For Admin
- "تنبيه: عدم تسجيل حضور الحصة" - Alert: Lesson attendance not recorded
- "مخالفات تسجيل الحضور" - Attendance recording violations
- "مخالفات متكررة" - Repeated violations
- "عدد المخالفات في آخر 7 أيام" - Number of violations in last 7 days
