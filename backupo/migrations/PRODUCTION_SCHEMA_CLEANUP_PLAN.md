# Production Schema Cleanup & Migration Plan

**Status:** DRAFT - DO NOT EXECUTE WITHOUT APPROVAL  
**Risk Level:** HIGH  
**Estimated Downtime:** 15-30 minutes  
**Created:** 2026-05-03

---

## Executive Summary

### Safe to Remove (After Migration)
- `teachers` table → merge into `users` (canonical user model)
- `teacher_id_mapping` → legacy transition table, no longer needed
- `student_id_mapping` → legacy transition table, no longer needed
- `incident_queue` → appears unused, verify first
- `exit_cards` → replaced by `health_cards`, verify first
- `encrypted_fields` → appears unused, verify first
- `encryption_keys` → appears unused, verify first

### NOT Safe to Remove
- `users` → canonical user/auth table
- `students` → core entity
- `behavior_incidents` → active feature
- `exit_requests` → active feature
- `health_cards` → active feature
- `scan_events` → core attendance data
- `attendance_logs` → core attendance data
- `audit_trail` → compliance/security
- `security_events` → security monitoring
- `rate_limit_tracking` → security feature

### Needs Migration First
- All FK references from `teachers.id` → `users.id`
- Views/functions referencing `teachers`
- RLS policies on `teachers` → migrate to `users`
- Any unique data in `teachers` not in `users`

### High Risk Areas
1. **Auth system** - users table is auth source of truth
2. **Foreign keys** - many tables reference teachers.id
3. **QR scanning** - relies on person_id/UUID mapping
4. **RLS policies** - school_id isolation critical
5. **Partitioned tables** - scan_events, attendance_logs, audit_trail

---

## Database Problems Found

### Problem 1: Duplicate Teacher Identity System
**Evidence:**
- `teachers` table has: id, user_id, school_id, full_name_ar/en, email, phone, role, active
- `users` table has: id, school_id, person_id, full_name_ar/en, email, phone, role, roles[], is_active
- Many tables FK to `teachers.id` but `users.id` is auth source
- `teachers.user_id` references `users.id` creating circular dependency

**Risk:** HIGH
- Confusion about which table is source of truth
- Data sync issues between teachers and users
- Duplicate maintenance burden
- FK integrity issues if tables diverge

**Fix:**
- Migrate all teacher data into `users` table
- Update all FK references to point to `users.id`
- Create compatibility view `teachers` if app still expects it
- Deprecate old `teachers` table

**SQL Impact:**
- ~10-15 ALTER TABLE statements for FK updates
- Data migration for any unique teacher fields
- View creation for backward compatibility
- RLS policy migration

### Problem 2: Legacy Mapping Tables Still Present
**Evidence:**
- `teacher_id_mapping` created in migration 009 for person_id → UUID transition
- `student_id_mapping` created in migration 009 for person_id → UUID transition
- Migration 009 marked these for cleanup but never executed Phase I

**Risk:** MEDIUM
- Tables consume space unnecessarily
- May confuse developers about current ID system
- Functions may still reference them

**Fix:**
- Verify no functions/views depend on mapping tables
- Drop mapping tables
- Drop helper functions (get_teacher_uuid, get_student_uuid, etc.)

**SQL Impact:**
- DROP TABLE statements
- DROP FUNCTION statements
- Minimal risk if properly validated

### Problem 3: Unclear Partition Status
**Evidence:**
- Migration 006 creates partitioned tables with `_partitioned` suffix
- Migration never completed data migration or table rename
- Unclear if production uses partitioned or non-partitioned tables

**Risk:** HIGH
- Performance degradation if using wrong table
- Data split between old and new tables
- Queries may hit wrong table

**Fix:**
- Determine which tables are actually in use
- Complete partition migration if needed
- Or rollback partitioning if not needed

**SQL Impact:**
- Potentially large data migration
- Table renames
- FK constraint updates

### Problem 4: Orphaned Foreign Key References
**Evidence:**
- Multiple tables reference `teachers.id`
- If teachers table removed, FKs break
- Some FKs may already be broken if data deleted

**Risk:** HIGH
- Application errors on teacher-related queries
- Data integrity violations
- Cascade delete issues

**Fix:**
- Audit all FK references
- Update to reference `users.id`
- Add missing FK constraints where needed
- Fix orphaned records

**SQL Impact:**
- DROP CONSTRAINT + ADD CONSTRAINT for each FK
- Data cleanup for orphaned records

### Problem 5: Inconsistent Role Storage
**Evidence:**
- `teachers.role` (single VARCHAR)
- `users.role` (single VARCHAR)
- `users.roles` (VARCHAR[])
- `users.active_role` (VARCHAR)

**Risk:** MEDIUM
- Confusion about which field to use
- Role checks may miss data
- Permission bugs

**Fix:**
- Standardize on `users.roles[]` array
- Deprecate single `role` field
- Update all role checks to use array

**SQL Impact:**
- Data migration to populate roles array
- Application code updates

### Problem 6: Missing Indexes on Foreign Keys
**Evidence:**
- Many FK columns lack indexes
- Queries filtering by school_id, teacher_id, student_id may be slow

**Risk:** MEDIUM
- Slow queries
- Poor dashboard performance
- Timeout issues under load

**Fix:**
- Add indexes on all FK columns
- Add composite indexes for common query patterns
- Add partial indexes for active records

**SQL Impact:**
- Multiple CREATE INDEX statements
- May take time on large tables

### Problem 7: Weak RLS on Some Tables
**Evidence:**
- Some tables may not have school_id isolation
- Audit/security tables may allow cross-school access

**Risk:** HIGH (SECURITY)
- Data leakage between schools
- Privacy violations
- Compliance issues

**Fix:**
- Audit all RLS policies
- Ensure school_id filter on all policies
- Add missing policies

**SQL Impact:**
- CREATE POLICY statements
- ALTER TABLE ENABLE ROW LEVEL SECURITY

---

## Recommended Production Schema Direction

### Canonical User Model
**Single source of truth:** `public.users`

```sql
users (
  id UUID PRIMARY KEY,              -- matches auth.users.id
  school_id UUID NOT NULL,          -- RLS isolation
  person_id UUID,                   -- legacy, deprecate
  email VARCHAR UNIQUE,
  username VARCHAR,
  full_name_ar VARCHAR,
  full_name_en VARCHAR,
  phone VARCHAR,
  role VARCHAR,                     -- deprecated, use roles[]
  roles VARCHAR[],                  -- ['teacher', 'principal', etc.]
  active_role VARCHAR,              -- current active role
  person_type VARCHAR,              -- 'teacher' | 'student' | 'staff'
  is_active BOOLEAN,
  is_locked BOOLEAN,
  preferred_language VARCHAR,
  theme VARCHAR,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

**All teacher references use `users.id`**

### Canonical Student Model
**Single source of truth:** `public.students`

```sql
students (
  id UUID PRIMARY KEY,              -- single identifier
  school_id UUID NOT NULL,
  student_id_number VARCHAR,        -- human-readable ID
  full_name_ar VARCHAR,
  full_name_en VARCHAR,
  grade VARCHAR,
  section VARCHAR,
  gender VARCHAR,
  card_token TEXT UNIQUE,           -- QR code: STUDENT:{id}
  health_card_id UUID,              -- FK to health_cards
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
```

### Attendance Storage Model
**Partitioned by month for performance**

```sql
attendance_logs (
  id UUID PRIMARY KEY,
  school_id UUID NOT NULL,
  session_id UUID NOT NULL,         -- FK to scan_sessions
  student_id UUID NOT NULL,         -- FK to students.id
  status VARCHAR,
  scanned_at TIMESTAMPTZ,
  scanned_by UUID,                  -- FK to users.id (teacher)
  is_late BOOLEAN,
  late_minutes INTEGER,
  created_at TIMESTAMPTZ
) PARTITION BY RANGE (scanned_at);
```

### Scan Event Storage Model
**Partitioned by month for performance**

```sql
scan_events (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL,
  person_id UUID,                   -- deprecated
  person_uuid UUID,                 -- student or teacher UUID
  school_id UUID NOT NULL,
  student_id UUID,                  -- FK to students.id
  scanner_location VARCHAR,
  timestamp TIMESTAMPTZ,
  created_at TIMESTAMPTZ
) PARTITION BY RANGE (timestamp);
```

### Health Card Model
**Permissions and exit rules**

```sql
health_cards (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL UNIQUE,  -- FK to students.id
  school_id UUID NOT NULL,
  condition_type VARCHAR,
  allow_early_dismissal BOOLEAN,
  allow_assembly_entry BOOLEAN,
  allow_recess_entry BOOLEAN,
  extra_time_minutes INTEGER,
  requires_scan_return BOOLEAN,
  issued_by UUID NOT NULL,          -- FK to users.id
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ
)
```

### Behavior/Referral Model
**Incidents and administrative referrals**

```sql
behavior_incidents (
  id UUID PRIMARY KEY,
  school_id UUID NOT NULL,
  student_id UUID NOT NULL,         -- FK to students.id
  teacher_id UUID NOT NULL,         -- FK to users.id
  type VARCHAR,                     -- 'positive' | 'negative'
  violation_type VARCHAR,
  severity_level VARCHAR,
  status VARCHAR,
  incident_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)

administrative_referrals (
  id UUID PRIMARY KEY,
  school_id UUID NOT NULL,
  student_id UUID NOT NULL,
  referred_by_user_id UUID NOT NULL,  -- FK to users.id
  reason VARCHAR,
  status VARCHAR,
  created_at TIMESTAMPTZ
)
```

### Audit/Security Model
**Compliance and monitoring**

```sql
audit_trail (
  id UUID PRIMARY KEY,
  school_id UUID NOT NULL,
  user_id UUID,                     -- FK to users.id
  action VARCHAR,
  entity_type VARCHAR,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMPTZ
) PARTITION BY RANGE (created_at);

security_events (
  id UUID PRIMARY KEY,
  school_id UUID NOT NULL,
  event_type VARCHAR,
  severity VARCHAR,
  user_id UUID,
  is_resolved BOOLEAN,
  created_at TIMESTAMPTZ
)
```

---

## Suspicious Tables Classification

| Table Name | Status | Reason | Migration Required | Risk | Final Action |
|------------|--------|--------|-------------------|------|--------------|
| `teachers` | **MERGE** | Duplicates `users` table | YES - FK updates, data migration | HIGH | Merge into users, create compat view |
| `teacher_id_mapping` | **REMOVE** | Legacy transition table from migration 009 | NO | LOW | Drop after verifying no dependencies |
| `student_id_mapping` | **REMOVE** | Legacy transition table from migration 009 | NO | LOW | Drop after verifying no dependencies |
| `incident_queue` | **INVESTIGATE** | May be unused or replaced by administrative_referrals | MAYBE | MEDIUM | Check row count and app usage |
| `exit_cards` | **INVESTIGATE** | May be replaced by health_cards | MAYBE | MEDIUM | Check if still used vs health_cards |
| `encrypted_fields` | **INVESTIGATE** | Encryption feature may be unused | NO | LOW | Check row count, drop if empty |
| `encryption_keys` | **INVESTIGATE** | Encryption feature may be unused | NO | LOW | Check row count, drop if empty |
| `analytics_snapshots` | **KEEP** | May be used for reporting | NO | LOW | Keep, add indexes if needed |
| `predictive_insights` | **KEEP** | May be used for ML features | NO | LOW | Keep, add indexes if needed |
| `rate_limit_tracking` | **KEEP** | Security feature | NO | LOW | Keep, ensure RLS enabled |
| `security_events` | **KEEP** | Security monitoring | NO | LOW | Keep, ensure RLS enabled |
| `scan_events_partitioned` | **INVESTIGATE** | Partition migration incomplete | YES | HIGH | Complete migration or rollback |
| `attendance_logs_partitioned` | **INVESTIGATE** | Partition migration incomplete | YES | HIGH | Complete migration or rollback |
| `audit_trail_partitioned` | **INVESTIGATE** | Partition migration incomplete | YES | HIGH | Complete migration or rollback |

---

## Next Steps

1. **Run Discovery SQL** (`PRODUCTION_SCHEMA_AUDIT_DISCOVERY.sql`)
2. **Review Results** - Understand current state
3. **Approve Migration Plan** - Get stakeholder sign-off
4. **Schedule Maintenance Window** - 30-60 minutes
5. **Run Migration SQL** (see separate file)
6. **Run Validation SQL** - Verify success
7. **Monitor Application** - Watch for errors
8. **Run Cleanup SQL** - After 1-2 weeks validation

---

## Migration Phases

### Phase 0: Backup (5 min)
- Create schema backup
- Create backup tables for modified data
- Add migration log table

### Phase 1: Prepare Users Table (5 min)
- Add missing columns to users if needed
- Add indexes
- Normalize roles array

### Phase 2: Migrate Teacher Data (5 min)
- Copy unique teacher data to users
- Detect and report conflicts
- Preserve all data

### Phase 3: Update Foreign Keys (10 min)
- Update all FK references from teachers.id → users.id
- Update views/functions/policies
- Verify no broken references

### Phase 4: Create Compatibility Layer (2 min)
- Create `teachers` view for backward compatibility
- Ensure read-only access

### Phase 5: Deprecate Old Tables (1 min)
- Rename teachers → teachers_deprecated_backup_20260503
- Rename mapping tables → _deprecated_backup_20260503
- Revoke direct access

### Phase 6: Validation (5 min)
- Run all validation queries
- Check FK integrity
- Verify app functionality

### Phase 7: Cleanup (Later)
- After 2-4 weeks, drop deprecated tables
- Remove compatibility views if app updated
- Archive old data

---

## Rollback Strategy

Each phase has rollback SQL provided in separate file.

**Critical:** Test rollback in staging before production migration.

---

## Performance Hardening Recommendations

### Missing Indexes
```sql
-- Users table
CREATE INDEX idx_users_school_role ON users(school_id, role) WHERE is_active = true;
CREATE INDEX idx_users_school_roles ON users(school_id) WHERE is_active = true;
CREATE INDEX idx_users_email ON users(email) WHERE is_active = true;

-- Students table
CREATE INDEX idx_students_school_grade_section ON students(school_id, grade, section) WHERE is_active = true;
CREATE INDEX idx_students_card_token ON students(card_token) WHERE card_token IS NOT NULL;

-- Behavior incidents
CREATE INDEX idx_behavior_school_student_date ON behavior_incidents(school_id, student_id, incident_time DESC);
CREATE INDEX idx_behavior_school_teacher_date ON behavior_incidents(school_id, teacher_id, incident_time DESC);
CREATE INDEX idx_behavior_school_status ON behavior_incidents(school_id, status, incident_time DESC);

-- Exit requests
CREATE INDEX idx_exits_school_status_date ON exit_requests(school_id, status, requested_at DESC);
CREATE INDEX idx_exits_school_student ON exit_requests(school_id, student_id, requested_at DESC);
CREATE INDEX idx_exits_overdue ON exit_requests(school_id, status) WHERE status = 'overdue';

-- Scan events (if not partitioned)
CREATE INDEX idx_scan_events_school_date ON scan_events(school_id, timestamp DESC);
CREATE INDEX idx_scan_events_student_date ON scan_events(student_id, timestamp DESC) WHERE student_id IS NOT NULL;

-- Attendance logs (if not partitioned)
CREATE INDEX idx_attendance_school_date ON attendance_logs(school_id, scanned_at DESC);
CREATE INDEX idx_attendance_student_date ON attendance_logs(student_id, scanned_at DESC);
CREATE INDEX idx_attendance_late ON attendance_logs(school_id, scanned_at DESC) WHERE is_late = true;
```

### Partitioning Strategy
- **Current:** Migration 006 started but never completed
- **Recommendation:** Complete partition migration for scan_events, attendance_logs, audit_trail
- **Benefit:** 10-50x faster queries on date ranges
- **Cost:** Migration complexity, requires downtime

### Composite Indexes for Common Queries
```sql
-- Dashboard queries
CREATE INDEX idx_students_school_active ON students(school_id, is_active, grade, section);
CREATE INDEX idx_behavior_school_date_type ON behavior_incidents(school_id, incident_time DESC, type);
CREATE INDEX idx_exits_school_date_status ON exit_requests(school_id, requested_at DESC, status);
```

---

## Security Hardening Recommendations

### RLS Policy Audit
**Critical:** Every table MUST filter by school_id

```sql
-- Verify RLS enabled on all tables
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND rowsecurity = false
  AND tablename NOT IN ('schools', 'migrations');

-- Add RLS to any missing tables
ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;

-- Standard policy template
CREATE POLICY school_isolation_policy ON <table_name>
  FOR ALL
  TO authenticated
  USING (school_id = (SELECT school_id FROM users WHERE id = auth.uid()))
  WITH CHECK (school_id = (SELECT school_id FROM users WHERE id = auth.uid()));
```

### Auth.uid() Mapping
**Verify:** All policies correctly map auth.uid() → users.id → school_id

```sql
-- Test query
SELECT 
  auth.uid() as auth_user_id,
  u.id as user_id,
  u.school_id,
  u.role,
  u.is_active
FROM users u
WHERE u.id = auth.uid();
```

### Service Role Operations
**Audit:** Which operations require service role vs user role

- Cron jobs → service role
- Admin operations → service role
- User queries → authenticated role with RLS

### Audit Trail Completeness
**Verify:** All sensitive operations logged

```sql
-- Check audit coverage
SELECT 
  entity_type,
  action,
  COUNT(*) as event_count
FROM audit_trail
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY entity_type, action
ORDER BY event_count DESC;
```

---

## Validation Checklist

After migration, verify:

- [ ] No teacher/user data lost
- [ ] All FK references valid
- [ ] No orphaned records
- [ ] App still has all active teacher users
- [ ] Student attendance queries work
- [ ] Scan system works
- [ ] Health card system works
- [ ] Exit system works
- [ ] Behavior logging works
- [ ] RLS policies protect school data
- [ ] Dashboard loads without errors
- [ ] QR scanning works
- [ ] Login works for all roles
- [ ] No 500 errors in logs
- [ ] Performance acceptable

---

**END OF PLAN**
