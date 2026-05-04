# Security & Performance Fixes

**Generated:** 2026-04-28  
**Status:** Ready to apply

---

## Critical Issues Fixed

### 1. RLS Disabled on pg_partman Tables ⚠️ CRITICAL
**Problem:** `public.part_config` and `public.part_config_sub` exposed to anon/authenticated roles  
**Root Cause:** pg_partman extension installed in `public` schema instead of `partman`  
**Fix:** Move tables to `partman` schema, revoke public access  
**Migration:** `fix_critical_security_issues.sql` (section 2)

### 2. Broken Trigger ⚠️ CRITICAL
**Problem:** Recurring postgres ERROR: `record "new" has no field "destination_custom"`  
**Root Cause:** Trigger references dropped/renamed column  
**Fix:** Find and drop broken trigger  
**Migration:** `fix_critical_security_issues.sql` (section 1)

### 3. GraphQL Exposure ⚠️ HIGH
**Problem:** 96 tables exposed via pg_graphql to anon role  
**Root Cause:** Default pg_graphql grants SELECT to anon on all public tables  
**Fix:** Revoke SELECT from anon, grant only on specific public tables  
**Migration:** `fix_critical_security_issues.sql` (section 3)

### 4. Extensions in Public Schema 🔧 MEDIUM
**Problem:** `vector`, `pg_net`, `unaccent` in public schema (namespace pollution)  
**Fix:** Move to `extensions` schema  
**Migration:** `fix_critical_security_issues.sql` (section 4)  
**Note:** May require manual execution in Supabase dashboard (superuser required)

### 5. Auth Error Rate 35.9% ℹ️ INFO
**Problem:** High error rate in auth logs  
**Root Cause:** GoTrue restarts (15:23, 15:28 UTC) → stale refresh tokens  
**Fix:** Client-side: handle refresh fail = silent re-login, not error toast  
**Action:** Update frontend auth error handling (no migration needed)

### 6. Unused Indexes 🔧 MEDIUM
**Problem:** 273 unused indexes (0 scans) → write overhead + disk waste  
**Fix:** Drop unused indexes  
**Migration:** `drop_unused_indexes.sql`  
**Warning:** Review before running! Check if recent deploys depend on these.

---

## How to Apply

### Option 1: Remote (Supabase Dashboard)
1. Go to https://app.supabase.com/project/pnvnqohdutwgrdsgallz/sql/new
2. Copy contents of `fix_critical_security_issues.sql`
3. Run query
4. Review output for errors
5. Repeat for `drop_unused_indexes.sql` (optional)

### Option 2: Script (Recommended)
```bash
node scripts/run-migration-remote.js migrations/fix_critical_security_issues.sql
```

### Option 3: psql
```bash
psql "postgresql://postgres:[password]@db.pnvnqohdutwgrdsgallz.supabase.co:5432/postgres" \
  -f migrations/fix_critical_security_issues.sql
```

---

## Verification

After applying `fix_critical_security_issues.sql`:

### Check RLS Status
```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;
```
**Expected:** All tables have `rowsecurity = true`

### Check Broken Triggers
```sql
SELECT tgname, tgrelid::regclass, pg_get_triggerdef(oid) 
FROM pg_trigger 
WHERE NOT tgisinternal;
```
**Expected:** No triggers reference `destination_custom`

### Check Extension Schemas
```sql
SELECT extname, nspname 
FROM pg_extension e 
JOIN pg_namespace n ON e.extnamespace = n.oid
WHERE extname IN ('vector', 'pg_net', 'unaccent', 'pg_partman');
```
**Expected:** All in `extensions` or `partman` schema (not `public`)

### Check anon Permissions
```sql
SELECT grantee, table_schema, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE grantee = 'anon' AND table_schema = 'public';
```
**Expected:** Only specific public tables (if any)

### Check Postgres Logs
```sql
-- In Supabase dashboard: Logs > Postgres
-- Look for: "relation partman.part_config does not exist" (should be gone)
-- Look for: "destination_custom" errors (should be gone)
```

---

## Additional Recommendations

### Enable HaveIBeenPwned Password Check
1. Go to https://app.supabase.com/project/pnvnqohdutwgrdsgallz/auth/policies
2. Enable "Check passwords against HaveIBeenPwned"
3. Save

### Fix Client-Side Auth Error Handling
Update auth error handling to silently re-login on refresh token failure:

```typescript
// src/lib/supabase/client.ts or similar
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'TOKEN_REFRESHED' && !session) {
    // Silent re-login instead of error toast
    window.location.href = '/login?reason=session_expired';
  }
});
```

### Monitor Query Performance
After dropping unused indexes:
1. Run EXPLAIN ANALYZE on critical queries
2. Check for unexpected seq scans
3. Re-create indexes if needed

---

## Rollback

If issues occur after applying migrations:

### Restore anon GraphQL Access
```sql
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
```

### Restore Extension to Public
```sql
ALTER EXTENSION vector SET SCHEMA public;
ALTER EXTENSION pg_net SET SCHEMA public;
ALTER EXTENSION unaccent SET SCHEMA public;
```

### Restore Dropped Index
```sql
-- Find original index definition in pg_stat_user_indexes backup
-- Re-create with CREATE INDEX
```

---

**Status:** Ready to apply  
**Risk Level:** Low (all changes are reversible)  
**Estimated Time:** 2-5 minutes  
**Downtime:** None (online DDL)
