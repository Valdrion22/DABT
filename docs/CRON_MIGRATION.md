# Cron Migration: Vercel → Supabase pg_cron

## Migration Complete ✅

**Date**: May 6, 2026  
**Status**: Fully migrated to Supabase pg_cron

## What Changed

### Before (Vercel Cron)
- Cron jobs configured in Vercel dashboard
- Required Vercel Pro plan for reliable scheduling
- External service calling API endpoints
- Potential cold starts and latency

### After (Supabase pg_cron)
- Cron jobs configured in Postgres database
- Native to Supabase (no extra cost)
- Direct database scheduling with pg_cron extension
- Reliable execution with pg_net for HTTP calls
- Secret stored securely in Supabase Vault

## Migrated Jobs

| Job | Schedule | Endpoint |
|-----|----------|----------|
| Check Overdue Exits | Every 3 minutes (`*/3 * * * *`) | `/api/cron/check-overdue-exits` |
| Cleanup Cache | Every 12 hours (`0 */12 * * *`) | `/api/cron/cleanup-cache` |

## Benefits

1. **Cost Savings**: No need for Vercel Pro plan for cron
2. **Reliability**: Native Postgres scheduling is more reliable
3. **Security**: Secrets stored in Supabase Vault (encrypted)
4. **Simplicity**: Everything in one place (Supabase)
5. **Monitoring**: Built-in job history in `cron.job_run_details`

## What You Don't Need Anymore

- ❌ Vercel cron configuration in dashboard
- ❌ Vercel Pro plan (if only used for cron)
- ❌ Separate cron monitoring tools

## What Stays the Same

- ✅ API endpoints remain unchanged
- ✅ CRON_SECRET authentication still required
- ✅ Same functionality and behavior
- ✅ Same error handling and logging

## Rollback Plan (if needed)

If you need to rollback to Vercel cron:

1. Configure cron jobs in Vercel dashboard
2. Disable Supabase cron jobs:
   ```sql
   SELECT cron.unschedule('dabt-check-overdue-exits-every-3-minutes');
   SELECT cron.unschedule('dabt-cleanup-cache-every-12-hours');
   ```

## Monitoring

Check job execution:
```sql
-- View recent runs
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

## Related Documentation

- [Supabase Cron Setup](./SUPABASE_CRON_SETUP.md) - Complete setup guide
- [Supabase pg_cron Docs](https://supabase.com/docs/guides/database/extensions/pg_cron)
