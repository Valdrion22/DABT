# Identity System Migration Guide

## Overview

The database identity system is being consolidated from **dual IDs** (integer `id` + integer `person_id`) to **UUID-only**. This document tells you exactly what to change in the app code.

### What Changed in the DB (Already Done)

- `students.uuid` column added (UUID, unique, NOT NULL)
- `teachers.uuid` column added (UUID, unique, NOT NULL)
- `student_id_mapping` table created (maps `integer_id` <-> `student_uuid`)
- `teacher_id_mapping` table created (maps `integer_id` <-> `teacher_uuid`)
- Helper functions: `get_student_uuid(int)`, `get_student_integer_id(uuid)`, etc.
- QR code functions: `generate_student_qr_code(uuid)`, `parse_qr_code(text)`
- `users.person_type` column added ('student' | 'teacher' | 'staff' | 'admin')
- Auto-sync triggers keep mapping tables up to date

### What Still Needs to Happen (Your Job)

1. Swap `students.id` PK from INTEGER to UUID
2. Swap `teachers.id` PK from INTEGER to UUID
3. Update all FK columns from INTEGER to UUID
4. Update all app code to use UUID strings instead of numbers

---

## Phase 1: Update Type Definitions (Do This First)

### `src/lib/types/behavior.ts`
```
Line 84:  student_id: number  ->  student_id: string  (UUID)
Line 87:  teacher_id: number  ->  teacher_id: string
Line 89:  admin_id?: number   ->  admin_id?: string
Line 145: student_id: number  ->  student_id: string
Line 183: student_id: number  ->  student_id: string
Line 197: student_id?: number ->  student_id?: string
Line 217: student_id: number  ->  student_id: string
```

### `src/lib/types/behavior-records.ts`
```
Line 8:  student_id: number  ->  student_id: string
Line 20: student_id: number  ->  student_id: string
```

### `src/lib/types/user.ts`
```
Line 59: person_id: number | null  ->  person_id: string | null  (UUID)
```

### `src/lib/health-cards/types.ts`
```
Line 38: student_id: number  ->  student_id: string
Line 59: student_id: number  ->  student_id: string
```

### `src/lib/print/student-card-generator.ts`
```
Line 7: id: number  ->  id: string  (UUID - used for QR generation)
```

### `src/lib/auth/parser.ts`
```
Line 13:  person_id: number   ->  person_id: string | null
Line 166: person_id conversion ->  keep as string, no parseInt
Line 212: person_id || 0      ->  person_id || null
```

### `src/lib/queries/students.ts`
```
Line 9:  id: number           ->  id: string (UUID)
Line 84: getStudentById(id: number) -> getStudentById(id: string)
```

---

## Phase 2: Update QR Code System (Critical)

### `src/lib/qr/student-qr.ts`
**Before:**
```ts
personId: number;
studentId: number;
// QR payload: { personId: 123, studentId: 456 }
```
**After:**
```ts
studentUuid: string;
// QR payload: "STUDENT:<uuid>"
// Use the DB function: generate_student_qr_code(uuid)
```

### `src/lib/scanner/qr-validation.ts`
**Before:**
```ts
parseInt(parts[4])  // parsing integer person_id from QR
```
**After:**
```ts
// Parse UUID directly from QR string
// The DB function parse_qr_code() handles both old INTEGER and new UUID formats
// During transition, support both formats
```

### `src/app/api/attendance/batch-submit/route.ts`
```
Line 65: parseInt(student.studentId)  ->  student.studentId (already a UUID string)
```

---

## Phase 3: Update Validation Schemas

### `src/lib/api/server/mutations/behavior.ts`
```
Line 14: student_id: z.number().int().positive()
      -> student_id: z.string().uuid()
```

### `src/lib/api/server/mutations/attendance.ts`
```
Line 14: person_id: z.number().int().positive()
      -> person_id: z.string().uuid()
Line 64: scanned_by: teacher.person_id  (now UUID string)
Line 85: .in('person_id', uniquePersonIds)  (now UUID array)
```

### `src/lib/api/server/mutations/exits.ts`
```
Line 24: getActiveHealthCard(supabase, studentId: number)
      -> getActiveHealthCard(supabase, studentId: string)
```

---

## Phase 4: Update Query Functions

All these files use `.eq('student_id', numericValue)` and must change to UUID:

| File | Line | Change |
|------|------|--------|
| `src/lib/api/server/queries/attendance.ts` | 16, 56 | `studentId?: number` -> `string` |
| `src/lib/api/server/queries/behavior.ts` | 17, 53, 232 | `studentId?: number` -> `string` |
| `src/lib/api/server/queries/exits.ts` | 16, 46 | `studentId?: number` -> `string` |
| `src/lib/api/server/queries/attendance-officer.ts` | 169 | `.eq('student_id', studentId)` |
| `src/lib/api/timeline.ts` | 12, 51, 71 | `student_id: number` -> `string` |
| `src/lib/exits/student-context.ts` | 31, 52, 60, 70, 82, 91 | All `studentId: number` -> `string` |
| `src/lib/exits/check-overdue.ts` | 11, 74 | `student_id: number` -> `string` |
| `src/lib/cron/check-overdue-exits.ts` | 11, 74 | `student_id: number` -> `string` |

---

## Phase 5: Update Components

### `src/features/behavior/components/behavior-form.tsx`
```
Line 52: student_id: initialStudentId  (now string UUID)
```

### `src/features/behavior/components/wizard/step-1-student.tsx`
- Student search should use `student_id_number` (string field, unchanged) for display
- Internal ID references become UUID

### `src/features/exits/components/wizard/step-1-student.tsx`
- Same pattern as behavior wizard

### `src/lib/intelligence/smart-student-loader.ts`
- Search still works on `student_id_number` (string, no change needed)
- Internal `id` field becomes UUID string

---

## Phase 6: Regenerate Supabase Types

After the DB PK swap, run:
```bash
npx supabase gen types typescript --project-id pnvnqohdutwgrdsgallz > src/lib/supabase/types.ts
```

This auto-updates 50+ type definitions across all tables.

Also update `src/lib/supabase/type-extensions.ts`:
```
Line 10: student_id: number  ->  student_id: string
Line 79: student_id: number  ->  student_id: string
```

---

## Phase 7: DB PK Swap Migration (Run After App Code Updated)

Run this migration AFTER all app code is updated:

```sql
-- ============================================
-- FINAL: Swap PKs from INTEGER to UUID
-- ============================================
-- WARNING: All dev data will be re-created after this

-- 1. Drop ALL foreign keys referencing students.id (INTEGER)
ALTER TABLE administrative_referrals DROP CONSTRAINT IF EXISTS administrative_referrals_student_id_fkey;
ALTER TABLE alert_log DROP CONSTRAINT IF EXISTS alert_log_student_id_fkey;
ALTER TABLE attendance_audit_log DROP CONSTRAINT IF EXISTS attendance_audit_log_student_id_fkey;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS fk_behavior_student;
ALTER TABLE card_print_log DROP CONSTRAINT IF EXISTS card_print_log_student_id_fkey;
ALTER TABLE daily_attendance_summary DROP CONSTRAINT IF EXISTS fk_daily_attendance_student;
ALTER TABLE exit_cards DROP CONSTRAINT IF EXISTS exit_cards_student_id_fkey;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS fk_exit_student;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS fk_health_cards_student;
ALTER TABLE incident_queue DROP CONSTRAINT IF EXISTS incident_queue_student_id_fkey;
ALTER TABLE late_return_alerts DROP CONSTRAINT IF EXISTS late_return_alerts_student_id_fkey;
ALTER TABLE student_events DROP CONSTRAINT IF EXISTS student_events_student_id_fkey;
ALTER TABLE student_profile_cache DROP CONSTRAINT IF EXISTS student_profile_cache_student_id_fkey;

-- Also drop attendance_logs FK (student_id is INTEGER there too)
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS fk_attendance_student;

-- 2. Drop students old PK, make uuid the PK
ALTER TABLE students DROP CONSTRAINT students_pkey;
ALTER TABLE students DROP COLUMN id;
ALTER TABLE students RENAME COLUMN uuid TO id;
ALTER TABLE students ADD PRIMARY KEY (id);

-- 3. Convert all student_id columns from INTEGER to UUID
ALTER TABLE administrative_referrals ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE alert_log ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE attendance_audit_log ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE behavior_incidents ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE card_print_log ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE daily_attendance_summary ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE exit_cards ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE exit_requests ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE health_cards ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE incident_queue ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE late_return_alerts ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE student_events ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE student_profile_cache ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);
ALTER TABLE attendance_logs ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);

-- scan_events.person_id → rename to student_id and convert
ALTER TABLE scan_events RENAME COLUMN person_id TO student_id;
ALTER TABLE scan_events ALTER COLUMN student_id TYPE UUID USING get_student_uuid(student_id);

-- 4. Re-add FK constraints
ALTER TABLE behavior_incidents ADD CONSTRAINT fk_behavior_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE;
ALTER TABLE exit_requests ADD CONSTRAINT fk_exit_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE;
ALTER TABLE health_cards ADD CONSTRAINT fk_health_cards_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE;
ALTER TABLE daily_attendance_summary ADD CONSTRAINT fk_daily_attendance_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE;
ALTER TABLE attendance_logs ADD CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE;
-- Add FKs for remaining tables as needed

-- 5. Same process for teachers
ALTER TABLE teachers DROP CONSTRAINT teachers_pkey;
ALTER TABLE teachers DROP COLUMN id;
ALTER TABLE teachers RENAME COLUMN uuid TO id;
ALTER TABLE teachers ADD PRIMARY KEY (id);

-- 6. Drop users.person_id (replaced by person_type + direct UUID relationships)
ALTER TABLE users DROP COLUMN IF EXISTS person_id;

-- 7. Drop mapping tables (no longer needed)
DROP TABLE IF EXISTS student_id_mapping;
DROP TABLE IF EXISTS teacher_id_mapping;

-- 8. Drop helper functions (no longer needed)
DROP FUNCTION IF EXISTS get_student_uuid(INTEGER);
DROP FUNCTION IF EXISTS get_student_integer_id(UUID);
DROP FUNCTION IF EXISTS get_teacher_uuid(INTEGER);
DROP FUNCTION IF EXISTS get_teacher_integer_id(UUID);
```

---

## Tables That Reference students.id (All Need FK Updates)

| Table | Column | Current Type | New Type |
|-------|--------|-------------|----------|
| administrative_referrals | student_id | INTEGER | UUID |
| alert_log | student_id | INTEGER | UUID |
| attendance_audit_log | student_id | INTEGER | UUID |
| attendance_logs | student_id | INTEGER | UUID |
| behavior_incidents | student_id | INTEGER | UUID |
| card_print_log | student_id | INTEGER | UUID |
| daily_attendance_summary | student_id | INTEGER | UUID |
| exit_cards | student_id | INTEGER | UUID |
| exit_requests | student_id | INTEGER | UUID |
| health_cards | student_id | INTEGER | UUID |
| incident_queue | student_id | INTEGER | UUID |
| late_return_alerts | student_id | INTEGER | UUID |
| scan_events | person_id | INTEGER | UUID (rename to student_id) |
| student_events | student_id | INTEGER | UUID |
| student_profile_cache | student_id | INTEGER | UUID |

---

## Testing Checklist

After refactoring:
- [ ] QR code scanning works (new UUID format)
- [ ] QR code scanning works (old integer format, during transition)
- [ ] Attendance batch submission works
- [ ] Behavior incident creation works
- [ ] Exit request creation works
- [ ] Health card creation works
- [ ] Student search works
- [ ] Student profile loads
- [ ] Teacher dashboard loads
- [ ] Principal dashboard loads
- [ ] All API routes return UUID-based responses
- [ ] Supabase realtime subscriptions still work
- [ ] Materialized views refresh without errors
