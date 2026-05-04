# Attendance Officer Migrations

Run these migrations to enable attendance officer dashboard functionality.

---

## Required Migrations

### 1. Add class_id to scan_sessions
**File:** `add_scan_sessions_class_id.sql`

**Purpose:** Links scan sessions to classes table for efficient attendance officer queries.

**Changes:**
- Adds `class_id UUID` column to `scan_sessions`
- Creates index on `(class_id, started_at)`
- Backfills existing records based on grade/section

**Run:**
```bash
psql -d your_database -f migrations/add_scan_sessions_class_id.sql
```

---

### 2. Add student_id to scan_events
**File:** `add_scan_events_student_id.sql`

**Purpose:** Simplifies period-by-period attendance queries.

**Changes:**
- Adds `student_id BIGINT` column to `scan_events`
- Creates index on `(student_id, timestamp)`
- Backfills existing records based on person_id

**Run:**
```bash
psql -d your_database -f migrations/add_scan_events_student_id.sql
```

---

## Existing Required Tables

These should already exist from previous migrations:

### daily_attendance_summary
Created by: `add_absence_officer_role_part2.sql`

Columns:
- `student_id`, `school_id`, `date`
- `computed_status` (present/absent/late/excused_absent/partial_absence)
- `first_period_status`
- `late_count_today`
- `total_periods`, `present_periods`, `absent_periods`, `excused_periods`

### recalculate_daily_attendance() Function
Created by: `add_absence_officer_role_part2.sql`

Signature:
```sql
recalculate_daily_attendance(
  p_student_id BIGINT,
  p_school_id UUID,
  p_date DATE
) RETURNS TEXT
```

Called after inserting attendance_logs to update daily summary.

---

## Verification Queries

### Check class_id column exists
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'scan_sessions' 
AND column_name = 'class_id';
```

### Check student_id column exists
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'scan_events' 
AND column_name = 'student_id';
```

### Check recalculate function exists
```sql
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_name = 'recalculate_daily_attendance';
```

### Test data flow
```sql
-- Check recent scan sessions have class_id
SELECT 
  id,
  class_id,
  grade,
  section,
  teacher_id,
  started_at
FROM scan_sessions
WHERE started_at > NOW() - INTERVAL '7 days'
ORDER BY started_at DESC
LIMIT 10;

-- Check scan events have student_id
SELECT 
  id,
  session_id,
  person_id,
  student_id,
  timestamp
FROM scan_events
WHERE timestamp > NOW() - INTERVAL '7 days'
ORDER BY timestamp DESC
LIMIT 10;

-- Check daily summaries are being populated
SELECT 
  date,
  COUNT(*) as student_count,
  COUNT(*) FILTER (WHERE computed_status = 'present') as present,
  COUNT(*) FILTER (WHERE computed_status = 'absent') as absent,
  COUNT(*) FILTER (WHERE computed_status = 'late') as late
FROM daily_attendance_summary
WHERE date >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY date
ORDER BY date DESC;
```

---

## Rollback (if needed)

### Remove class_id from scan_sessions
```sql
DROP INDEX IF EXISTS idx_scan_sessions_class_id;
ALTER TABLE scan_sessions DROP COLUMN IF EXISTS class_id;
```

### Remove student_id from scan_events
```sql
DROP INDEX IF EXISTS idx_scan_events_student_id;
ALTER TABLE scan_events DROP COLUMN IF EXISTS student_id;
```

---

## Notes

1. **Type Mismatch:** `users.school_id` is BIGINT, but `attendance_logs.school_id` is UUID. RLS policies cast: `users.school_id::TEXT::UUID`

2. **Performance:** `recalculate_daily_attendance()` called per student in loop. Consider batch optimization for large classes.

3. **Backfill:** Both migrations include backfill logic for existing records. Safe to run on production.

4. **Indexes:** Both migrations create indexes for query performance. Monitor index usage with:
```sql
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE indexname IN ('idx_scan_sessions_class_id', 'idx_scan_events_student_id')
ORDER BY idx_scan DESC;
```

---

## Migration Order

1. Run `add_scan_sessions_class_id.sql`
2. Run `add_scan_events_student_id.sql`
3. Verify with test queries above
4. Deploy code changes (already done)
5. Test attendance officer dashboard

---

**Status:** Ready to run on production after testing on staging.
