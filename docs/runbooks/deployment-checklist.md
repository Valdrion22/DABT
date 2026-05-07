# Deployment Checklist

This checklist gates every release. If any item is red, the deploy is paused.

## Pre-Flight

- [ ] `npm run check` is green on the release branch.
- [ ] `npm run build` is green with `typescript.ignoreBuildErrors` disabled.
- [ ] CI run for the merge commit is green (quality + security jobs).
- [ ] Playwright smoke (`npm run test:e2e`) passed locally or in the e2e CI job.
- [ ] No new high/critical findings from `npm run security:ci`.
- [ ] Required env vars exist in the target environment:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
  - `NEXT_PUBLIC_APP_URL`
  - any cron secrets used by `/api/cron/*`
- [ ] Supabase migrations for this release are reviewed and applied to the
      target environment - or explicitly deferred with a tracking note.
- [ ] Rollback path is known (previous deploy URL or commit SHA recorded).

## During Deploy

- [ ] Watch for build/transform errors in the host platform logs.
- [ ] Watch `/api/health` until `status === "healthy"`.
- [ ] Verify the new deploy actually serves the expected git SHA
      (header, footer, or `__NEXT_DATA__`).

## Post-Deploy Smoke (5 minutes)

- [ ] `/api/health` returns `200` with `status: healthy`.
- [ ] `/login` renders and rejects bogus credentials.
- [ ] One real teacher login completes through to the dashboard.
- [ ] One real attendance submit succeeds (or skip if outside school hours).
- [ ] Scanner page loads on a known device that the school uses.
- [ ] No error spike in the host platform's logs since cutover.

## If Anything Is Red

1. Do not silence health checks.
2. Trigger rollback to the previously-known-good deploy.
3. Open an incident note - see [`incident-response.md`](incident-response.md).
4. Capture the failure (logs, screenshots, `/api/health` body) before any
   destructive cleanup.
