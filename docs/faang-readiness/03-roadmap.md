# 4-6 Week Roadmap

This roadmap is optimized for impact and dependency order. Do not polish around broken gates. Stabilize first.

## Week 1: Truthful Baseline

Goal: make local checks meaningful.

Tasks:

- Fix TypeScript parser blockers.
- Fix bad imports in realtime hooks.
- Fix invalid destructured option typing.
- Update lint ignores for generated/build/local folders.
- Move or ignore backup files.
- Add scripts:
  - `check`
  - `check:types`
  - `check:lint`
  - `check:test`
  - `check:full`
- Add `.github/workflows/ci.yml`.
- Keep `typescript.ignoreBuildErrors` only temporarily, with a TODO and ticket reference.

Exit criteria:

- Typecheck either passes or has a small documented list of real type errors.
- Lint only reports real source issues.
- CI runs on PR and push.
- Build status is no longer treated as the only quality signal.

## Week 2: Test Environment And Existing Failures

Goal: make tests deterministic and fix current test failures.

Tasks:

- Split Jest projects or scripts into:
  - Unit tests
  - Browser/jsdom tests
  - Node/integration tests
- Gate Supabase/Turso tests behind env checks.
- Add mocks/polyfills for browser APIs where appropriate.
- Fix test bugs:
  - `policies` vs `data` naming bug.
  - Attendance review status mismatch.
  - Timeout defaults for real integration tests.
- Make `npm test` safe for local and CI without live services.
- Add coverage thresholds for core libraries only.

Exit criteria:

- Unit tests pass without network.
- Integration tests skip clearly when env is missing.
- Existing tests are green or intentionally quarantined with documented reason.

## Week 3: Core Workflow Correctness

Goal: protect school-day workflows.

Tasks:

- Add focused tests for:
  - Auth and role switching
  - Attendance session lifecycle
  - Attendance review and reconciliation
  - Exit request create/approve/return/overdue
  - Behavior positive/negative/review flows
  - Scanner valid/invalid/duplicate/offline states
- Standardize shared workflow result/error types.
- Make route handlers consistently validate inputs.
- Fix any bugs found by tests before expanding coverage.

Exit criteria:

- Core workflow logic has meaningful tests.
- Mutations have validation and predictable error shapes.
- High-risk regressions are blocked by CI.

## Week 4: Security And E2E

Goal: verify the app behaves correctly through the browser and server boundary.

Tasks:

- Add Playwright e2e smoke tests.
- Add seeded/test-mode accounts or documented env setup.
- Audit core API routes for:
  - Auth required
  - Role required
  - School scoping
  - Input validation
  - Audit logging
  - Rate limiting where needed
- Review Supabase service-role usage.
- Review RLS policies for core tables.

Exit criteria:

- E2E smoke tests pass locally and in CI or release workflow.
- Security audit has no unresolved critical/high findings.
- Public routes are explicitly documented.

## Week 5: Observability And Ops

Goal: make failures detectable.

Tasks:

- Implement or harden `/api/health`.
- Add structured logs with request IDs.
- Add metrics sink for API failures/latency and workflow failure rates.
- Add cron monitoring for overdue exits and cleanup.
- Add deployment checklist.
- Add incident response checklist.

Exit criteria:

- A broken Supabase connection is visible.
- Cron failures are visible.
- Operators have a checklist for release and incidents.

## Week 6: Product Polish And Final Scorecard

Goal: make the app impressive because it is stable.

Tasks:

- Responsive QA for critical workflows.
- Accessibility pass.
- Loading/empty/error/offline states.
- Remove exaggerated quality comments and docs.
- Prepare a reliable demo path.
- Fill out final scorecard.

Exit criteria:

- Scorecard is green or has explicitly accepted yellow items.
- Demo path works repeatedly.
- Docs describe reality accurately.

## Parallel Work Guidance

Safe parallel streams:

- CI/gates and docs cleanup
- Unit test additions by workflow
- Security route audit by route group
- UX responsive pass by page group

Avoid parallel edits to:

- `next.config.js`
- `tsconfig.json`
- `eslint.config.mjs`
- Shared Supabase clients
- Shared auth/protected-handler code

Those files are coordination hotspots.
