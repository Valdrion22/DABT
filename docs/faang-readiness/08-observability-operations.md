# Observability And Operations

The app needs to tell operators when school-day workflows are failing.

## Health Endpoint

Create or harden `/api/health`.

Response must be safe to expose internally:

```json
{
  "ok": true,
  "status": "healthy",
  "timestamp": "2026-05-06T00:00:00.000Z",
  "version": "0.1.0",
  "checks": {
    "app": "ok",
    "supabase": "ok",
    "requiredEnv": "ok"
  }
}
```

Rules:

- Do not leak secrets.
- Do not dump env values.
- Use short dependency checks.
- Return non-200 only when dependency failure should page/alert.

## Structured Logging

Add request-scoped logging.

Each log event should include:

- Request ID
- Route
- Method
- Actor ID if authenticated
- School ID if available
- Role if available
- Status code
- Duration
- Error code if failed

Do not log:

- Passwords
- Tokens
- Service keys
- Full student medical details
- Full QR secrets

## Metrics To Track

API:

- Request count
- Error count
- p50/p95/p99 latency
- Route-level failures

Auth:

- Login failures
- QR login failures
- Role switch failures

Attendance:

- Session creation failures
- Submit failures
- Review reconciliation failures
- Late/unsubmitted sessions

Exits:

- Create failures
- Approve failures
- Return failures
- Overdue count
- Cron overdue job status

Behavior:

- Create failures
- Review failures
- Urgent behavior count

Scanner:

- Scan success count
- Invalid QR count
- Duplicate scan count
- Camera permission denied count
- Offline/cache fallback count

Database:

- Supabase query failures
- Slow query warnings
- RLS denied counts where available

## Performance Budgets

Initial targets:

- Core API p95 under 800 ms for common reads in normal network conditions.
- Core mutation p95 under 1500 ms.
- Login/dashboard first usable state under 3 seconds on school hardware.
- Scanner feedback under 500 ms after QR decode when network is available.

Budgets should be measured before being enforced strictly.

## Cron Monitoring

Cron jobs:

- Check overdue exits.
- Cleanup cache.

Required:

- Last run timestamp.
- Last result.
- Duration.
- Error message/code if failed.
- Alert if missed expected run window.

## Runbooks

Create docs for:

- Deployment checklist.
- Incident response.
- Supabase outage mode.
- Scanner/camera troubleshooting.
- Failed migration rollback.
- Cron failure recovery.

## Release Checklist

Before release:

- CI green.
- Build green with type validation.
- E2E smoke green.
- Security audit complete.
- Migrations reviewed.
- Env vars verified.
- Health endpoint green.
- Rollback path known.

## Incident Severity

Severity 1:

- App unavailable during school day.
- Auth unavailable.
- Attendance cannot be submitted.
- Student exit state wrong or unavailable.

Severity 2:

- Scanner degraded with manual fallback available.
- Dashboards delayed.
- Non-critical reporting broken.

Severity 3:

- Visual polish issue.
- Non-blocking warning.
- Documentation bug.

## Acceptance

Observability is complete when a maintainer can answer:

- Is the app healthy right now?
- Are school-day workflows failing?
- Which route or dependency is failing?
- Did the last cron run succeed?
- What changed in the last deploy?
