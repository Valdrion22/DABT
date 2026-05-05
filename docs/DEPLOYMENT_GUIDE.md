# Deployment Guide

## Overview

This guide covers production deployment of DABT to Vercel with Supabase backend. The system is designed for high availability, security, and performance.

## Prerequisites

### Required Accounts
- **Vercel** account (Pro recommended for production)
- **Supabase** account (Pro tier for production)
- **Turso** account for edge caching
- **GitHub** account for CI/CD
- **Domain** with DNS access (optional)

### Required Tools
- Node.js 18+ and npm
- Git
- Supabase CLI (`npm install -g supabase`)
- Vercel CLI (`npm install -g vercel`)

---

## Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-org/dabt.git
cd dabt
npm install
```

### 2. Environment Variables

Create `.env.production` with production credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-production-service-role-key

# Turso Edge Cache
TURSO_DATABASE_URL=libsql://your-production-db.turso.io
TURSO_AUTH_TOKEN=your-production-turso-token

# Application
NEXT_PUBLIC_APP_URL=https://your-domain.com
NODE_ENV=production

# Security
CRON_SECRET=generate-strong-random-secret
NEXTAUTH_SECRET=generate-strong-random-secret

# Optional: Monitoring
VERCEL_ANALYTICS_ID=your-analytics-id
SENTRY_DSN=your-sentry-dsn
```

**Security Notes:**
- Never commit `.env.production` to Git
- Use different credentials for staging/production
- Rotate secrets every 90 days
- Store backups in secure vault (1Password, AWS Secrets Manager)

---

## Database Setup

### 1. Create Supabase Project

```bash
# Login to Supabase
npx supabase login

# Link to project
npx supabase link --project-ref your-project-ref

# Push migrations
npx supabase db push
```

### 2. Configure Database

**Connection Pooling:**
```sql
-- Enable PgBouncer for connection pooling
-- In Supabase Dashboard: Settings > Database > Connection Pooling
-- Use pooled connection string in production
```

**Performance Settings:**
```sql
-- Increase shared_buffers for better performance
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '128MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET wal_buffers = '16MB';
ALTER SYSTEM SET default_statistics_target = 100;
ALTER SYSTEM SET random_page_cost = 1.1;
ALTER SYSTEM SET effective_io_concurrency = 200;

-- Reload configuration
SELECT pg_reload_conf();
```

### 3. Create Partitions

```sql
-- Create monthly partitions for attendance_logs
-- Run this at the start of each month
CREATE TABLE attendance_logs_2026_06 PARTITION OF attendance_logs
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

-- Automate with cron job (see Cron Jobs section)
```

### 4. Enable Row-Level Security

```sql
-- Verify RLS is enabled on all tables
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND rowsecurity = false;

-- Enable if missing
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

### 5. Create Indexes

```sql
-- Performance-critical indexes
CREATE INDEX CONCURRENTLY idx_attendance_school_date 
  ON attendance_logs(school_id, scanned_at DESC);

CREATE INDEX CONCURRENTLY idx_students_active 
  ON students(school_id, grade, section) 
  WHERE is_active = true;

-- Monitor index usage
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan ASC;
```

---

## Turso Edge Cache Setup

### 1. Create Turso Database

```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Login
turso auth login

# Create database
turso db create dabt-production --location ams

# Get connection URL
turso db show dabt-production --url

# Create auth token
turso db tokens create dabt-production
```

### 2. Sync Schema

```bash
# Export Supabase schema
npx supabase db dump --schema public > schema.sql

# Import to Turso
turso db shell dabt-production < schema.sql
```

### 3. Configure Sync

```typescript
// lib/cache/turso-sync.ts
import { createClient } from '@libsql/client';

const turso = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!
});

// Sync students table (hourly)
export async function syncStudents() {
  const { data } = await supabase
    .from('students')
    .select('*')
    .eq('is_active', true);
  
  await turso.batch(
    data.map(student => ({
      sql: 'INSERT OR REPLACE INTO students VALUES (?, ?, ?, ...)',
      args: [student.id, student.name, ...]
    }))
  );
}
```

---

## Vercel Deployment

### 1. Connect Repository

```bash
# Login to Vercel
vercel login

# Link project
vercel link

# Set environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add TURSO_DATABASE_URL production
vercel env add TURSO_AUTH_TOKEN production
vercel env add CRON_SECRET production
```

### 2. Configure Build Settings

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "NODE_ENV": "production"
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "/api/:path*"
    }
  ]
}
```

### 3. Deploy

```bash
# Deploy to production
vercel --prod

# Or push to main branch (auto-deploy)
git push origin main
```

### 4. Configure Domain

```bash
# Add custom domain
vercel domains add your-domain.com

# Configure DNS
# Add CNAME record: your-domain.com -> cname.vercel-dns.com
```

---

## Post-Deployment Configuration

### 1. Supabase Auth Settings

**Dashboard → Authentication → URL Configuration:**
- Site URL: `https://your-domain.com`
- Redirect URLs: `https://your-domain.com/auth/callback`

**Email Templates:**
- Customize confirmation, reset password emails
- Add school branding

### 2. Supabase Storage

**Create Buckets:**
```sql
-- Student photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-photos', 'student-photos', false);

-- Health card documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('health-documents', 'health-documents', false);

-- Behavior incident attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('behavior-attachments', 'behavior-attachments', false);
```

**Storage Policies:**
```sql
-- Teachers can upload student photos
CREATE POLICY "Teachers upload photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'student-photos' AND
    auth.uid() IN (
      SELECT id FROM users 
      WHERE role IN ('teacher', 'admin') AND is_active = true
    )
  );
```

### 3. Cron Jobs

**Vercel Cron (vercel.json):**
```json
{
  "crons": [
    {
      "path": "/api/cron/sync-turso",
      "schedule": "0 * * * *"
    },
    {
      "path": "/api/cron/create-partitions",
      "schedule": "0 0 1 * *"
    },
    {
      "path": "/api/cron/cleanup-tokens",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/attendance-reminders",
      "schedule": "0 7 * * 1-5"
    }
  ]
}
```

**Cron Endpoints:**
```typescript
// app/api/cron/sync-turso/route.ts
export async function GET(req: Request) {
  // Verify cron secret
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  await syncStudentsToTurso();
  await syncTeachersToTurso();
  
  return Response.json({ success: true });
}
```

---

## Monitoring & Observability

### 1. Vercel Analytics

```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 2. Error Tracking (Sentry)

```bash
npm install @sentry/nextjs
```

```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  beforeSend(event) {
    // Filter sensitive data
    if (event.request) {
      delete event.request.cookies;
      delete event.request.headers;
    }
    return event;
  }
});
```

### 3. Database Monitoring

**Supabase Dashboard:**
- Monitor query performance
- Track connection pool usage
- Review slow queries
- Set up alerts for high CPU/memory

**Custom Monitoring:**
```sql
-- Create monitoring view
CREATE VIEW database_health AS
SELECT
  (SELECT count(*) FROM pg_stat_activity WHERE state = 'active') as active_connections,
  (SELECT count(*) FROM pg_stat_activity WHERE state = 'idle') as idle_connections,
  (SELECT count(*) FROM pg_stat_activity WHERE wait_event_type IS NOT NULL) as waiting_queries,
  pg_database_size('postgres') as database_size,
  (SELECT max(age(backend_xid)) FROM pg_stat_activity) as oldest_transaction_age;
```

### 4. Application Logs

```typescript
// lib/logger.ts
export function log(level: 'info' | 'warn' | 'error', message: string, meta?: any) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta
  };
  
  if (process.env.NODE_ENV === 'production') {
    // Send to logging service
    console.log(JSON.stringify(logEntry));
  } else {
    console.log(logEntry);
  }
}
```

---

## Performance Optimization

### 1. Next.js Configuration

```typescript
// next.config.js
module.exports = {
  reactStrictMode: true,
  swcMinify: true,
  
  // Image optimization
  images: {
    domains: ['your-project.supabase.co'],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30 // 30 days
  },
  
  // Compression
  compress: true,
  
  // Headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      }
    ];
  }
};
```

### 2. Database Query Optimization

```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT * FROM attendance_logs
WHERE school_id = 'uuid' AND scanned_at >= CURRENT_DATE;

-- Create covering indexes
CREATE INDEX idx_attendance_covering 
  ON attendance_logs(school_id, scanned_at DESC)
  INCLUDE (student_id, status, period);

-- Vacuum regularly
VACUUM ANALYZE attendance_logs;
```

### 3. Caching Strategy

```typescript
// lib/cache/strategy.ts
export const cacheConfig = {
  students: {
    ttl: 3600, // 1 hour
    staleWhileRevalidate: 7200 // 2 hours
  },
  attendance: {
    ttl: 300, // 5 minutes
    staleWhileRevalidate: 600 // 10 minutes
  },
  dashboard: {
    ttl: 60, // 1 minute
    staleWhileRevalidate: 120 // 2 minutes
  }
};
```

---

## Security Hardening

### 1. Rotate Credentials

```bash
# Rotate Supabase service role key
# Dashboard → Settings → API → Reset service_role key

# Update Vercel environment variable
vercel env rm SUPABASE_SERVICE_ROLE_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production

# Redeploy
vercel --prod
```

### 2. Enable Audit Logging

```sql
-- Enable pgAudit extension
CREATE EXTENSION IF NOT EXISTS pgaudit;

-- Configure audit logging
ALTER SYSTEM SET pgaudit.log = 'write, ddl';
ALTER SYSTEM SET pgaudit.log_catalog = off;
ALTER SYSTEM SET pgaudit.log_parameter = on;

SELECT pg_reload_conf();
```

### 3. Configure WAF (Vercel)

**Vercel Dashboard → Security:**
- Enable DDoS protection
- Configure rate limiting
- Set up IP allowlist (if needed)
- Enable bot protection

### 4. SSL/TLS Configuration

```typescript
// middleware.ts
export function middleware(req: NextRequest) {
  // Force HTTPS
  if (req.headers.get('x-forwarded-proto') !== 'https') {
    return NextResponse.redirect(
      `https://${req.headers.get('host')}${req.nextUrl.pathname}`,
      301
    );
  }
  
  return NextResponse.next();
}
```

---

## Backup & Disaster Recovery

### 1. Database Backups

**Supabase Automatic Backups:**
- Daily full backups (retained 7 days)
- Point-in-time recovery (7-day window)

**Manual Backup:**
```bash
# Export database
npx supabase db dump --file backup-$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup-$(date +%Y%m%d).sql s3://your-backup-bucket/
```

### 2. Disaster Recovery Plan

**RTO (Recovery Time Objective):** 1 hour  
**RPO (Recovery Point Objective):** 1 hour

**Recovery Steps:**
1. Restore database from backup
2. Redeploy application to Vercel
3. Update DNS if needed
4. Verify functionality
5. Notify users

### 3. Backup Verification

```bash
# Monthly backup test
# 1. Restore to staging environment
npx supabase db reset --db-url postgresql://staging-url

# 2. Run smoke tests
npm run test:e2e

# 3. Verify data integrity
npm run verify:backup
```

---

## Scaling Considerations

### Horizontal Scaling

**Vercel:**
- Auto-scales based on traffic
- No configuration needed
- Monitor usage in dashboard

**Supabase:**
- Upgrade to Pro/Team tier
- Enable read replicas
- Use connection pooling

### Vertical Scaling

**Database:**
- Upgrade Supabase plan (more CPU/RAM)
- Optimize queries before scaling
- Monitor resource usage

**Application:**
- Optimize bundle size
- Implement code splitting
- Use edge functions for heavy operations

### Database Partitioning

```sql
-- Partition by month for large tables
CREATE TABLE attendance_logs_2026_07 PARTITION OF attendance_logs
  FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

-- Archive old partitions
ALTER TABLE attendance_logs DETACH PARTITION attendance_logs_2025_01;
-- Move to cold storage or drop
```

---

## Rollback Procedures

### Application Rollback

```bash
# Vercel: Rollback to previous deployment
vercel rollback

# Or redeploy specific commit
vercel --prod --force
```

### Database Rollback

```bash
# Revert last migration
npx supabase migration down

# Or restore from backup
npx supabase db reset --db-url postgresql://backup-url
```

---

## Health Checks

### Application Health

```typescript
// app/api/health/route.ts
export async function GET() {
  const checks = {
    database: await checkDatabase(),
    cache: await checkTurso(),
    storage: await checkStorage()
  };
  
  const healthy = Object.values(checks).every(c => c.status === 'ok');
  
  return Response.json(
    { healthy, checks },
    { status: healthy ? 200 : 503 }
  );
}
```

### Monitoring Endpoints

```bash
# Health check
curl https://your-domain.com/api/health

# Database status
curl https://your-domain.com/api/health/database

# Cache status
curl https://your-domain.com/api/health/cache
```

---

## Troubleshooting

### Common Issues

**1. Database Connection Errors**
```bash
# Check connection string
echo $NEXT_PUBLIC_SUPABASE_URL

# Verify RLS policies
SELECT * FROM pg_policies WHERE schemaname = 'public';

# Check connection pool
SELECT count(*) FROM pg_stat_activity;
```

**2. Slow Queries**
```sql
-- Find slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Add missing indexes
CREATE INDEX CONCURRENTLY idx_name ON table(column);
```

**3. High Memory Usage**
```sql
-- Check table sizes
SELECT schemaname, tablename, 
       pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Vacuum large tables
VACUUM FULL attendance_logs;
```

---

## Maintenance Schedule

### Daily
- Monitor error rates
- Check application logs
- Verify backup completion

### Weekly
- Review slow queries
- Check disk usage
- Update dependencies

### Monthly
- Rotate credentials
- Test disaster recovery
- Review security logs
- Optimize database

### Quarterly
- Security audit
- Performance review
- Capacity planning
- Update documentation

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
