# DABT Production Schema Migration: Executive Summary
**Date:** 2026-05-03

---

## 1. Executive Summary

### What is Safe to Remove (After Migration)
1. **`teachers** table → merge into `users` (canonical user model) - already handled by migration
2. **`teacher_id_mapping`** - legacy transition table (72 estimated rows)
3. **`student_id_mapping`** - legacy transition table
4. **`incident_queue`** - appears unused (40 kB, -1 rows)
5. **`exit_cards`** - appears unused (40 kB, -1 rows)
6. **`encrypted_fields`** - appears unused (40 kB, -1 rows)
7. **`encryption_keys`** - appears unused (32 kB, -1 rows)

### What is NOT Safe to Remove
- **`users`** → canonical user/auth table
- **`students`** → core entity
- **`behavior_incidents`** → active feature
- **`exit_requests`** → active feature
- **`health_cards`** → active feature
- **`scan_events`** → core attendance data
- **`attendance_logs`** → core attendance data
- **`audit_trail`** → compliance/security
- **`analytics_snapshots`** - keep for reporting (24 kB)
- **`predictive_insights`** - keep for ML features (32 kB)
- **`rate_limit_tracking`** - security feature (40 kB)
- **`security_events`** - security monitoring (40 kB)

### What Needs Migration First
- All FK references from `teachers.id` → already migrated (already using `users.id` in most tables!)
- Compatibility view to replace the `teachers` table with a view on `users`

### High Risk Areas
1. **Auth system** - users table is auth source of truth
2. **Partitioned tables** - scan_events, attendance_logs, audit_trail (verify if partitioned correctly)

---

## 2. Database Problems Found

### Problem 1: Duplicate Teacher Identity System
**Evidence:**
- `teachers` table duplicates user information already present in `users`
- Most FK constraints already reference `users.id`, not `teachers.id`
- `teachers.user_id` references `users.id` creating circular dependency
- Application is already using `users` table for teacher data in most places

**Risk:** MEDIUM (already mitigated by using `users` as source of truth
- Data sync issues if tables diverge
- Duplicate maintenance burden
- Confusion about source of truth

**Fix:**
- Migrate any remaining teachers to users
- Rename teachers table to deprecated backup
- Create compatibility view for backward compatibility

**SQL Impact:**
- CREATE VIEW creation for backward compatibility
- Rename TABLE for safety

---

## 3. Recommended Production Schema Direction

### Canonical User Model
**Single source of truth:** `public.users`

**All teacher references use `users.id`

### Canonical Student Model
**Single source of truth:** `public.students`

### Attendance Storage Model
**Use existing `attendance_logs` and `scan_events` tables

---

## 4. Suspicious Tables Classification

| Table Name | Likely Status | Reason | Migration Required | Risk Level | Final Action |
|-----------|-----------------|--------|-------------------|-------------|--------------|
| teachers | **DEPRECATE | Duplicates `users`, already replaced | YES (mostly) | MEDIUM | Rename to deprecated, create compat view |
| teacher_id_mapping | **REMOVE** | Legacy transition table | NO | LOW | Rename deprecated |
| student_id_mapping | **REMOVE** | Legacy transition table | NO | LOW | Rename deprecated |
| incident_queue | **INVESTIGATE** | Appears unused (-1 rows) | NO | LOW | Rename deprecated for now |
| exit_cards | **INVESTIGATE** | Appears unused (-1 rows) | NO | LOW | Rename deprecated for now |
| encrypted_fields | **INVESTIGATE** | Appears unused (-1 rows) | NO | LOW | Rename deprecated for now |
| encryption_keys | **INVESTIGATE** | Appears unused (-1 rows) | NO | LOW | Rename deprecated for now |
| analytics_snapshots | **KEEP** | May be used for reporting | NO | LOW | Keep |
| predictive_insights | **KEEP** | May be used for ML features | NO | LOW | Keep |
| rate_limit_tracking | **KEEP** | Security feature | NO | LOW | Keep |
| security_events | **KEEP** | Security monitoring | NO | LOW | Keep |

---

## 5. Migration Files Created

1. **`011_discovery_audit.sql`**: Run first to inspect current state
2. **`012_safe_production_migration.sql`**: Safe migration with no hard drops
3. **`013_rollback_safe_migration.sql`**: Rollback script
4. **`014_validation_migration.sql`**: Validation queries
5. **`015_optional_hard_drop_after_validation.sql`**: Optional hard drops (only after 2-4 weeks of validation)

---

## 6. Migration Steps

1. **Run discovery SQL: `011_discovery_audit.sql` in Supabase SQL Editor
2. **Review results**: Analyze the output
3. **Run migration**: `012_safe_production_migration.sql
4. **Validate**: Run `014_validation_migration.sql` to verify success
5. **Monitor**: Wait 2-4 weeks of production usage
6. **Optional hard drop**: Only if all good, run `015_optional_hard_drop_after_validation.sql`
