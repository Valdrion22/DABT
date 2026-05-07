# Supabase pg_cron Setup

## ✅ Setup Complete

Your Supabase pg_cron jobs are now configured and running!

> **Note**: This replaces Vercel Cron. You no longer need Vercel's cron configuration.

## 📋 Configuration Summary

### Cron Secret
- **Secret Name**: `cron_secret`
- **Secret Value**: `8Up45hYt7mm9Dph0tmF0960P8E3nf9Pj2ntuVzSOuwE=`
- **Storage**: Supabase Vault (encrypted)
- **Secret ID**: `891254ee-6e57-466d-84d1-cd5d3637ca7d`
- **Created**: 2026-05-06 14:21:14 UTC

### Active Cron Jobs

#### 1. Check Overdue Exits
- **Job Name**: `dabt-check-overdue-exits-every-3-minutes`
- **Schedule**: `*/3 * * * *` (every 3 minutes)
- **Endpoint**: `https://dabtedu.vercel.app/api/cron/check-overdue-exits`
- **Status**: ✅ Active
- **Job ID**: 6

#### 2. Cleanup Cache
- **Job Name**: `dabt-cleanup-cache-every-12-hours`
- **Schedule**: `0 */12 * * *` (every 12 hours at minute 0)
- **Endpoint**: `https://dabtedu.vercel.app/api/cron/cleanup-cache`
- **Status**: ✅ Active
- **Job ID**: 7

## 🔧 Extensions Enabled

- ✅ `pg_cron` - PostgreSQL job scheduler
- ✅ `pg_net` - HTTP client for making requests
- ✅ `vault` - Secure secret storage

## 📊 Monitoring Cron Jobs

### View All Jobs
```sql
SELECT jobid, jobname, schedule, active, command 
FROM cron.job 
ORDER BY jobname;
```

### View Job Run History
```sql
SELECT 
  jobid,
  runid,
  job_pid,
  database,
  username,
  command,
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
ORDER BY start_time DESC
LIMIT 20;
```

### Check Recent Job Executions
```sql
SELECT 
  j.jobname,
  jrd.status,
  jrd.return_message,
  jrd.start_time,
  jrd.end_time,
  (jrd.end_time - jrd.start_time) as duration
FROM cron.job_run_details jrd
JOIN cron.job j ON j.jobid = jrd.jobid
ORDER BY jrd.start_time DESC
LIMIT 10;
```

## 🛠️ Management Commands

### Unschedule a Job
```sql
SELECT cron.unschedule('job-name-here');
```

### Manually Trigger a Job (for testing)
```sql
-- Test the overdue exits check
SELECT net.http_post(
  url := 'https://dabtedu.vercel.app/api/cron/check-overdue-exits',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer ' || (
      SELECT decrypted_secret
      FROM vault.decrypted_secrets
      WHERE name = 'cron_secret'
    )
  ),
  body := jsonb_build_object('source', 'manual-test', 'time', now()),
  timeout_milliseconds := 30000
);
```

### Update Job Schedule
```sql
-- First unschedule
SELECT cron.unschedule('dabt-check-overdue-exits-every-3-minutes');

-- Then reschedule with new timing
SELECT cron.schedule(
  'dabt-check-overdue-exits-every-3-minutes',
  '*/10 * * * *',  -- Changed to every 10 minutes
  $$
  SELECT net.http_post(
    url := 'https://dabtedu.vercel.app/api/cron/check-overdue-exits',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret
        FROM vault.decrypted_secrets
        WHERE name = 'cron_secret'
      )
    ),
    body := jsonb_build_object('source', 'supabase-cron', 'time', now()),
    timeout_milliseconds := 30000
  );
  $$
);
```

## 🔐 Security Notes

1. The cron secret is stored encrypted in Supabase Vault
2. Only the database can decrypt it via `vault.decrypted_secrets`
3. The secret is sent as a Bearer token to authenticate cron requests
4. Your API endpoints should verify this token matches `process.env.CRON_SECRET`

## 📝 API Endpoint Implementation

Your cron endpoints should verify the secret:

```typescript
// app/api/cron/check-overdue-exits/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');
  
  if (token !== process.env.CRON_SECRET) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Your cron logic here
  // ...

  return NextResponse.json({ success: true });
}
```

## 🚀 Next Steps

1. ✅ Cron secret stored in Vault
2. ✅ pg_cron and pg_net extensions enabled
3. ✅ Two cron jobs scheduled and active
4. ⏳ Wait for next scheduled run to verify execution
5. 📊 Monitor job execution in `cron.job_run_details`

## 🔗 Related Files

- Migration: `supabase/migrations/20260505_supabase_cron_check_overdue_exits.sql`
- Migration: `supabase/migrations/20260505_supabase_cron_cleanup_cache.sql`
- Environment: `.env.local` (contains CRON_SECRET)
- Environment: `.env` (contains CRON_SECRET)

## 📚 Resources

- [Supabase pg_cron Documentation](https://supabase.com/docs/guides/database/extensions/pg_cron)
- [pg_cron GitHub](https://github.com/citusdata/pg_cron)
- [Cron Expression Format](https://crontab.guru/)
