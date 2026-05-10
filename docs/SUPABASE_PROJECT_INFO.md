# Supabase Project Information

## Current Project

**Project Reference**: `lbudxgidollrmxjkvehu`  
**Project Name**: Dabt  
**Organization ID**: `lbudxgidollrmxjkvehu`  
**Organization Slug**: `lbudxgidollrmxjkvehu`

## Project URLs

- **Dashboard**: https://supabase.com/dashboard/project/lbudxgidollrmxjkvehu
- **API URL**: https://lbudxgidollrmxjkvehu.supabase.co
- **Database**: Direct connection via Supabase client

## Environment Variables

Your `.env.local` and `.env` files are configured with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://lbudxgidollrmxjkvehu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SUPABASE_ACCESS_TOKEN=<your-access-token>
```

## Active Features

### ✅ Enabled Extensions
- `pg_cron` - PostgreSQL job scheduler
- `pg_net` - HTTP client for network requests
- `vault` - Secure secret storage

### ✅ Active Cron Jobs
1. **Check Overdue Exits**
   - Schedule: Every 3 minutes (`*/3 * * * *`)
   - Job ID: 6
   - Status: Active

2. **Cleanup Cache**
   - Schedule: Every 12 hours (`0 */12 * * *`)
   - Job ID: 7
   - Status: Active

### ✅ Vault Secrets
- `cron_secret` - Used for authenticating cron job HTTP requests
  - Secret ID: `891254ee-6e57-466d-84d1-cd5d3637ca7d`
  - Created: 2026-05-06 14:21:14 UTC

## Management via MCP

Since Supabase CLI is not installed locally, all database operations are managed through:

1. **Supabase MCP** (Model Context Protocol)
   - Execute SQL queries
   - Apply migrations
   - Manage cron jobs
   - View logs and diagnostics

2. **Supabase Dashboard**
   - Visual interface for database management
   - Table editor
   - SQL editor
   - Logs and monitoring

## Quick Commands (via MCP)

### View Cron Jobs
```sql
SELECT jobid, jobname, schedule, active 
FROM cron.job 
ORDER BY jobname;
```

### View Cron Job History
```sql
SELECT 
  j.jobname,
  jrd.status,
  jrd.return_message,
  jrd.start_time,
  jrd.end_time
FROM cron.job_run_details jrd
JOIN cron.job j ON j.jobid = jrd.jobid
ORDER BY jrd.start_time DESC
LIMIT 10;
```

### View Vault Secrets
```sql
SELECT id, name, description, created_at 
FROM vault.secrets;
```

## Migration Files Location

All migrations are stored in: `supabase/migrations/`

Current migrations:
- `20260505_attendance_audit_log.sql`
- `20260505_attendance_audit_log_v2.sql`
- `20260505_attendance_review_teacher_pickups_and_indexes.sql`
- `20260505_security_definer_restrictions.sql`
- `20260505_security_hardening_complete.sql`
- `20260505_security_linter_fixes.sql`
- `20260505_security_linter_fixes_rollback.sql`
- `20260505_supabase_cron_check_overdue_exits.sql`
- `20260505_supabase_cron_cleanup_cache.sql`

## Related Documentation

- [Supabase Cron Setup](./SUPABASE_CRON_SETUP.md)
- [Cron Migration Guide](./CRON_MIGRATION.md)
- [Security Improvements](./SECURITY_IMPROVEMENTS.md)

## Support

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Support**: https://supabase.com/dashboard/support
- **Community**: https://github.com/supabase/supabase/discussions
