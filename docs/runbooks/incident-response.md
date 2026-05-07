# Incident Response

When an incident is suspected during the school day, treat speed-of-mitigation
as more important than perfect attribution.

## Severity (from docs/faang-readiness/08-observability-operations.md)

| Sev | Examples | Action window |
| --- | --- | --- |
| Sev 1 | App down, auth down, attendance cannot be submitted, exit state corrupted | Mitigate immediately, notify stakeholders within 15 minutes |
| Sev 2 | Scanner degraded with manual fallback, dashboards delayed, non-critical reporting broken | Mitigate same day, notify by end of day |
| Sev 3 | Visual polish, non-blocking warning, doc bug | Track in backlog |

## First 10 Minutes

1. Confirm the report from at least one independent source (a second user, a
   second device, or an automated alert).
2. Check `/api/health`. Capture the JSON body.
3. Check the host platform deploy log for a recent change.
4. Decide: rollback or roll-forward?
   - If a deploy in the last 30 minutes correlates with the incident: roll
     back first, investigate after.
   - Otherwise: continue diagnosis.
5. Post a short status note in the team channel:
   `Sev <n> | <summary> | impact: <who/what> | next update in 15m`.

## Diagnosis Order

1. Application: deploy logs, recent commits, `/api/health` `requiredEnv` and
   `supabase` checks.
2. Supabase: dashboard status page, recent schema migrations, RLS changes.
3. Auth: token refresh failures, role-switch failures.
4. Cron: last successful run for overdue exits and cache cleanup. Confirm the
   cron secret is still valid.
5. Network/CDN: DNS, TLS, host platform incident page.

## Common Mitigations

- **Stale cache after deploy** -> purge CDN cache for `/`, `/login`, the
  dashboards.
- **Supabase RLS regression** -> revert the most recent SQL migration; redeploy
  the previous commit.
- **Cron loop wedged** -> re-trigger the cron with the documented secret; if it
  fails twice, disable the cron and switch to manual reconciliation.
- **Service-role key leak suspected** -> rotate the key in Supabase, update
  the host platform secret, redeploy.

## After Mitigation

- Write a short timeline in `docs/runbooks/incidents/<date>-<slug>.md` (create
  the folder if it doesn't exist).
- Capture the trigger, detection time, mitigation time, and root cause if
  known. Don't blame; document.
- File at least one follow-up: a missing alert, a missing test, or a missing
  runbook step.

## Do Not

- Do not commit secrets to the runbook.
- Do not paste full session tokens or student PII into chat.
- Do not "fix" an issue with `git push --force` to rewrite history during the
  incident.
- Do not skip pre-commit hooks to ship a hot patch unless the on-call lead
  approves and you record it in the timeline.
