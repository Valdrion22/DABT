# Run Phase 1 Migration

## Prerequisites

1. Backup database first
2. Test on staging/dev environment
3. Verify Supabase connection

## Run Migration

```bash
# Option 1: Via Supabase Dashboard
# 1. Go to SQL Editor
# 2. Copy/paste fix_attendance_review_system_phase1_schema.sql
# 3. Run

# Option 2: Via psql
psql $DATABASE_URL -f migrations/fix_attendance_review_system_phase1_schema.sql

# Option 3: Via Node script
node scripts/run-migration-remote.js migrations/fix_attendance_review_system_phase1_schema.sql
```

## Verify Migration

```sql
-- Check enums created
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'attendance_status_enum'::regtype
ORDER BY enumsortorder;
-- Expected: present, excused_absent, unexcused_absent

SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'review_status_enum'::regtype
ORDER BY enumsortorder;
-- Expected: normal, pending_review, reviewed, corrected

-- Check columns added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'attendance_logs' 
  AND column_name IN ('attendance_status', 'review_status', 'context_type', 'date', 'period_id');
-- Expected: 5 rows

-- Check data migrated
SELECT 
  COUNT(*) as total,
  COUNT(attendance_status) as has_attendance_status,
  COUNT(date) as has_date,
  COUNT(*) FILTER (WHERE review_status = 'pending_review') as needs_review
FROM attendance_logs;
-- Expected: total = has_attendance_status = has_date

-- Check functions created
SELECT proname 
FROM pg_proc 
WHERE proname IN ('reconcile_period_attendance', 'calculate_student_daily_attendance');
-- Expected: 2 rows

-- Check view created
SELECT viewname 
FROM pg_views 
WHERE viewname = 'attendance_logs_with_context';
-- Expected: 1 row
```

## Post-Migration Steps

### 1. Link Exits to Attendance

```sql
-- Find attendance records that overlap with approved exits
UPDATE attendance_logs al
SET 
  context_type = 'authorized_exit',
  context_ref_id = er.id,
  attendance_status = 'present'
FROM exit_requests er
WHERE al.student_id = er.student_id
  AND al.date = DATE(er.requested_at)
  AND er.status = 'approved'
  AND al.context_type = 'normal_attendance'
  AND EXISTS (
    SELECT 1 FROM schedule_templates st
    WHERE st.id = al.period_id
      AND er.requested_at <= (al.date || ' ' || st.end_time)::TIMESTAMP
      AND (er.actual_return_at IS NULL OR er.actual_return_at >= (al.date || ' ' || st.start_time)::TIMESTAMP)
  );
```

### 2. Recalculate Daily Summaries

```sql
-- Recalculate for last 30 days
DO $
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN 
    SELECT DISTINCT student_id, school_id, date
    FROM attendance_logs
    WHERE date >= CURRENT_DATE - INTERVAL '30 days'
  LOOP
    PERFORM recalculate_daily_attendance(
      rec.student_id,
      rec.school_id,
      rec.date
    );
  END LOOP;
END $;
```

### 3. Update Existing Code

Code already updated:
- ✅ `src/app/api/attendance/process-scan/route.ts`
- ✅ `src/app/api/attendance/batch-submit/route.ts`
- ✅ `src/app/api/attendance/period-grid/route.ts` (new)
- ✅ `src/app/api/attendance/edit-period/route.ts` (new)

### 4. Deploy UI

New pages:
- `/dashboard/attendance/review` - Period grid + edit modal

New components:
- `PeriodAttendanceGrid`
- `EditPeriodModal`
- `AttendanceReviewClient`

## Rollback (if needed)

```sql
-- Drop new columns
ALTER TABLE attendance_logs 
DROP COLUMN IF EXISTS attendance_status,
DROP COLUMN IF EXISTS review_status,
DROP COLUMN IF EXISTS context_type,
DROP COLUMN IF EXISTS context_ref_id,
DROP COLUMN IF EXISTS context_metadata,
DROP COLUMN IF EXISTS period_id,
DROP COLUMN IF EXISTS period_number,
DROP COLUMN IF EXISTS date;

-- Drop functions
DROP FUNCTION IF EXISTS reconcile_period_attendance(UUID, DATE, INTEGER);
DROP FUNCTION IF EXISTS calculate_student_daily_attendance(UUID, DATE);

-- Drop view
DROP VIEW IF EXISTS attendance_logs_with_context;

-- Drop enums
DROP TYPE IF EXISTS attendance_status_enum CASCADE;
DROP TYPE IF EXISTS review_status_enum CASCADE;
DROP TYPE IF EXISTS attendance_context_type CASCADE;
```

## Testing Checklist

After migration:

- [ ] Run verification queries (all pass)
- [ ] Check existing attendance flow still works
- [ ] Test QR scanner creates records with new fields
- [ ] Test batch submit creates records with new fields
- [ ] Access `/dashboard/attendance/review`
- [ ] Select date/grade/section
- [ ] Grid loads without errors
- [ ] Hover shows period details
- [ ] Click opens edit modal
- [ ] Edit modal shows 3 status options
- [ ] Save creates audit log
- [ ] Approved exit shows as present + badge
- [ ] Daily absence calculated correctly
- [ ] No TypeScript errors
- [ ] No console errors

## Support

If issues:
1. Check migration logs
2. Check Supabase logs
3. Check browser console
4. Run verification queries
5. Check `docs/ATTENDANCE_REVIEW_SYSTEM.md`

---

**Status:** Ready to run
**Estimated Time:** 2-5 minutes
**Downtime:** None (additive changes only)
