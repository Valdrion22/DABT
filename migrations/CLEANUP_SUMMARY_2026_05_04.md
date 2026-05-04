# Database Cleanup Summary - May 4, 2026

**Status:** ✅ COMPLETED  
**Migration:** `cleanup_unused_tables_and_functions`  
**Executed:** 2026-05-04

---

## What Was Removed

### Tables Dropped (5 total)
1. **encrypted_fields** (0 rows) - Unused encryption feature
2. **encryption_keys** (0 rows) - Unused encryption feature
3. **teacher_id_mapping** (0 rows) - Legacy UUID transition table
4. **student_id_mapping** (0 rows) - Legacy UUID transition table
5. **exit_cards** (0 rows) - Replaced by health_cards

### Functions Dropped (11 total)

**Encryption Functions (5):**
- `encrypt_sensitive_field()`
- `get_encrypted_field()`
- `search_encrypted_field()`
- `rotate_encryption_key()`
- `get_encryption_statistics()`

**Legacy Mapping Functions (6):**
- `get_teacher_uuid()`
- `get_teacher_integer_id()`
- `get_student_uuid()`
- `get_student_integer_id()`
- `sync_teacher_id_mapping()`
- `sync_student_id_mapping()`

---

## Security Fixes Applied

### RLS Enabled on Partition Tables (12 tables)
Previously these partitions had RLS disabled, exposing data:

**attendance_logs partitions:**
- `attendance_logs_2026_05`
- `attendance_logs_2026_06`
- `attendance_logs_2026_07`
- `attendance_logs_2026_08`

**audit_trail partitions:**
- `audit_trail_2026_05`
- `audit_trail_2026_06`
- `audit_trail_2026_07`
- `audit_trail_2026_08`

**scan_events partitions:**
- `scan_events_2026_05`
- `scan_events_2026_06`
- `scan_events_2026_07`
- `scan_events_2026_08`

### RLS Policies Added
All partition tables now have `school_isolation_policy` enforcing:
```sql
school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
```

---

## What Was Kept

### Tables NOT Removed
- **incident_queue** - Active feature (Level 3 behavior incidents)
- **teachers_deprecated_backup_20260503_final** - Referenced by `incident_queue_with_students` view
- All other production tables

### Why These Were Kept
- `incident_queue` has active functions and view dependencies
- Backup table still referenced by production view
- Can be removed later after view is updated

---

## Impact Assessment

### Storage Saved
- 5 empty tables removed
- 11 unused functions removed
- Minimal storage impact (all tables had 0 rows)

### Security Improvements
- ✅ Fixed RLS on 12 partition tables
- ✅ Added school_id isolation policies
- ✅ Closed potential data leak via partitions

### Application Impact
- ✅ No breaking changes
- ✅ No active features affected
- ✅ All FK constraints intact

---

## Remaining Security Advisors

After cleanup, Supabase advisor still reports:

### High Priority (3 issues)
1. **SECURITY DEFINER views** - 3 views bypass RLS
   - `public.teachers`
   - `public.students_teacher_view`
   - `public.health_card_permissions`

### Medium Priority
2. **Function search_path mutable** - 40+ functions need `SET search_path = ''`
3. **GraphQL exposure** - Many tables visible to anon/authenticated roles
4. **SECURITY DEFINER functions** - 14 functions callable by anon role

### Low Priority
5. **RLS enabled but no policies** - 4 tables in backup schema
6. **Extension in public schema** - `pg_net` should move to extensions schema

---

## Next Steps

### Immediate (High Priority)
1. **Fix SECURITY DEFINER views** - Convert to SECURITY INVOKER or add proper RLS
2. **Revoke anon access** - Remove SELECT from anon role on sensitive tables
3. **Fix function search_path** - Add `SET search_path = ''` to all functions

### Short Term
4. Update `incident_queue_with_students` view to not reference deprecated backup
5. Drop `teachers_deprecated_backup_20260503_final` after view update
6. Move `pg_net` extension to extensions schema

### Long Term
7. Review GraphQL exposure - decide which tables should be public
8. Audit SECURITY DEFINER functions - convert to SECURITY INVOKER where possible
9. Enable leaked password protection in Auth settings

---

## Verification Queries

Check cleanup success:
```sql
-- Verify tables removed
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('encrypted_fields', 'encryption_keys', 'teacher_id_mapping', 'student_id_mapping', 'exit_cards');
-- Should return 0 rows

-- Verify RLS enabled on partitions
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename ~ '_(2026_0[5-8])$';
-- All should show rowsecurity = true

-- Verify policies exist
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename ~ '_(2026_0[5-8])$';
-- Should show school_isolation_policy for each partition
```

---

## Migration File

To sync this migration to local:
```bash
supabase migration fetch
```

Migration name: `cleanup_unused_tables_and_functions`

---

**Cleanup completed successfully. Database is cleaner and more secure.**
